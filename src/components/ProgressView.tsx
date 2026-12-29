'use client';

import React, { useMemo, useState } from 'react';
import { Trash, X } from '@phosphor-icons/react';
import { useGym } from './GymContext';
import {
  BarChart,
  Chips,
  Header,
  Hero,
  Insight,
  LineChart,
  List,
  PrimaryButton,
  Row,
  Screen,
  SecondaryButton,
  Sheet,
  Unit,
} from './kit';
import { WorkoutSession } from '@/lib/types';
import {
  byNewest,
  computeExerciseBests,
  computeStreak,
  computeWeeklyCount,
  daysSince,
  displayToKg,
  estimate1RM,
  estimate1RMBrzycki,
  formatDateFull,
  formatDateShort,
  formatDuration,
  formatVolume,
  formatWeight,
  getTodayISO,
  kgToDisplay,
  shortName,
} from '@/lib/utils';

type View = 'exercise' | 'history' | 'body' | '1rm';
type Metric = 'e1rm' | 'weight' | 'volume';

const METRICS: { id: Metric; label: string }[] = [
  { id: 'e1rm', label: 'Estimasi 1RM' },
  { id: 'weight', label: 'Beban maks' },
  { id: 'volume', label: 'Volume' },
];

const fmt = (n: number) => n.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const round1 = (n: number) => Math.round(n * 10) / 10;
const change = (n: number) => (n > 0 ? 'Naik' : n < 0 ? 'Turun' : 'Tetap');

export function ProgressView() {
  const [view, setView] = useState<View>('exercise');
  const open = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0 });
  };
  const back = () => open('exercise');

  if (view === 'history') return <HistoryScreen onBack={back} />;
  if (view === 'body') return <BodyScreen onBack={back} />;
  if (view === '1rm') return <OneRmScreen onBack={back} />;
  return <ExerciseScreen onOpen={open} />;
}

/* Gerakan ini makin kuat? */
function ExerciseScreen({ onOpen }: { onOpen: (v: View) => void }) {
  const { data, getExerciseById, setActiveTab } = useGym();
  const { workouts, bodyMetrics } = data;
  const unit = data.settings.unit;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [metric, setMetric] = useState<Metric>('e1rm');
  const [pickerOpen, setPickerOpen] = useState(false);

  const tracked = useMemo(() => {
    const ids = [...new Set(byNewest(workouts).flatMap((w) => w.exercises.map((e) => e.exerciseId)))];
    return ids
      .map((id) => ({
        id,
        name: getExerciseById(id)?.name ?? id,
        best: computeExerciseBests(workouts, id),
        sessions: workouts.filter((w) => w.exercises.some((e) => e.exerciseId === id)).length,
      }))
      .filter((t) => t.best.maxWeightKg > 0);
  }, [workouts, getExerciseById]);

  // Bawaan: gerakan dengan sesi terbanyak, karena trennya paling bisa dibaca
  const exercise =
    tracked.find((t) => t.id === selectedId) ??
    [...tracked].sort((a, b) => b.sessions - a.sessions || b.best.maxE1RMKg - a.best.maxE1RMKg)[0];

  const history = useMemo(() => {
    if (!exercise) return [];
    return byNewest(workouts)
      .reverse()
      .flatMap((w) => {
        const sets = w.exercises
          .filter((e) => e.exerciseId === exercise.id)
          .flatMap((e) => e.sets)
          .filter((s) => s.completed && s.type !== 'W');
        if (sets.length === 0) return [];
        const top = sets.reduce((a, s) => {
          const diff =
            metric === 'weight'
              ? s.weightKg - a.weightKg
              : estimate1RM(s.weightKg, s.reps) - estimate1RM(a.weightKg, a.reps);
          return diff > 0 ? s : a;
        });
        const kg =
          metric === 'weight'
            ? top.weightKg
            : metric === 'e1rm'
              ? estimate1RM(top.weightKg, top.reps)
              : sets.reduce((n, s) => n + s.weightKg * s.reps, 0);
        // Volume tidak dibulatkan per 0,5 lbs seperti beban
        const value = round1(metric === 'volume' && unit === 'lbs' ? kg * 2.2046226218 : kgToDisplay(kg, unit));
        return [{ id: w.id, date: formatDateShort(w.finishedAt), value, top, count: sets.length }];
      });
  }, [workouts, exercise, metric, unit]);

  const more = (
    <List title="Catatan lain">
      <Row label="Riwayat sesi" value={`${workouts.length} sesi`} onClick={() => onOpen('history')} />
      <Row
        label="Berat badan"
        value={
          bodyMetrics.some((b) => b.weightKg)
            ? formatWeight([...bodyMetrics].reverse().find((b) => b.weightKg)!.weightKg!, unit)
            : 'Belum ada'
        }
        onClick={() => onOpen('body')}
      />
      <Row label="Kalkulator 1RM" value="Buka" onClick={() => onOpen('1rm')} />
    </List>
  );

  if (!exercise || history.length === 0) {
    return (
      <Screen
        sky="toska"
        zone={
          <>
            <Header title="Progres" sub="Belum ada data latihan" />
            <Hero
              value={
                <>
                  0 <Unit>sesi</Unit>
                </>
              }
              text="Selesaikan satu sesi, lalu perkembangan tiap gerakan muncul di sini."
            />
          </>
        }
        action={<PrimaryButton onClick={() => setActiveTab('workout')}>Mulai latihan</PrimaryButton>}
      >
        {more}
      </Screen>
    );
  }

  const label = METRICS.find((m) => m.id === metric)!.label;
  const shown = history.slice(-6);
  const first = shown[0];
  const last = shown[shown.length - 1];
  const diff = round1(last.value - first.value);
  const record = Math.max(...history.map((h) => h.value));

  return (
    <>
      <Screen
        sky="toska"
        zone={
          <>
            <Header title={exercise.name} sub={`${label}, ${shown.length} sesi terakhir`} />
            <Hero
              value={
                <>
                  {fmt(last.value)} <Unit>{unit}</Unit>
                </>
              }
              text={
                shown.length === 1 ? (
                  `Baru 1 sesi tercatat, ${first.date}.`
                ) : diff === 0 ? (
                  <>
                    <b>Tetap</b> sejak {first.date}.
                  </>
                ) : (
                  <>
                    <b>
                      {change(diff)} {fmt(Math.abs(diff))} {unit}
                    </b>{' '}
                    sejak {first.date}.
                  </>
                )
              }
              chart={
                <BarChart
                  points={shown.map((h) => ({ label: h.date, value: h.value }))}
                  format={fmt}
                  summary={`${label} ${exercise.name}: ${shown.map((h) => `${h.date} ${fmt(h.value)} ${unit}`).join(', ')}`}
                />
              }
            />
            <Chips label="Ukuran progres" items={METRICS} value={metric} onChange={setMetric} />
            <TrendInsight values={shown.map((h) => h.value)} unit={unit} />
          </>
        }
        action={<PrimaryButton onClick={() => setPickerOpen(true)}>Pilih gerakan lain</PrimaryButton>}
      >
        <List title={metric === 'volume' ? 'Volume per sesi' : 'Set terbaik'} sub={label}>
          {shown
            .slice(-3)
            .reverse()
            .map((h) => (
              <Row
                key={h.id}
                label={metric === 'volume' ? `${h.count} set` : `${formatWeight(h.top.weightKg, unit)} × ${h.top.reps}`}
                sub={h.date}
                tag={history.length > 1 && h.value === record ? 'PR' : undefined}
                value={`${fmt(h.value)} ${unit}`}
              />
            ))}
        </List>
        {more}
      </Screen>

      {pickerOpen && (
        <Sheet title="Pilih gerakan" onClose={() => setPickerOpen(false)}>
          <div className="divide-y divide-[var(--border-subtle)]">
            {[...tracked]
              .sort((a, b) => b.best.maxE1RMKg - a.best.maxE1RMKg)
              .map((t) => (
                <Row
                  key={t.id}
                  label={t.name}
                  below={`${t.sessions} sesi, estimasi 1RM ${formatWeight(t.best.maxE1RMKg, unit)}`}
                  value={formatWeight(t.best.maxWeightKg, unit)}
                  status={t.id === exercise.id ? 'aktif' : undefined}
                  onClick={() => {
                    setSelectedId(t.id);
                    setPickerOpen(false);
                    window.scrollTo({ top: 0 });
                  }}
                />
              ))}
          </div>
        </Sheet>
      )}
    </>
  );
}

function TrendInsight({ values, unit }: { values: number[]; unit: string }) {
  const steps = values.slice(1).map((v, i) => round1(v - values[i]));
  const latest = steps[steps.length - 1];
  if (latest === undefined) {
    return <Insight title="Tren belum terbaca">Butuh minimal 2 sesi untuk membandingkan.</Insight>;
  }
  const amount = `${fmt(Math.abs(latest))} ${unit}`;
  const earlier = steps.slice(0, -1);
  const average = earlier.length ? round1(earlier.reduce((a, b) => a + b, 0) / earlier.length) : null;
  const title =
    latest < 0
      ? 'Turun dari sesi sebelumnya'
      : latest === 0
        ? 'Bertahan di angka yang sama'
        : average !== null && average > 0 && latest > average
          ? 'Naiknya makin cepat'
          : 'Masih naik';
  return (
    <Insight title={title}>
      {latest === 0 ? 'Sesi terakhir sama dengan sebelumnya.' : `Sesi terakhir ${change(latest).toLowerCase()} ${amount}.`}
      {average !== null &&
        (average === 0
          ? ' Sebelumnya rata-rata tetap.'
          : ` Sebelumnya rata-rata ${change(average).toLowerCase()} ${fmt(Math.abs(average))} ${unit} per sesi.`)}
    </Insight>
  );
}

/* Seberapa rutin aku latihan? */
function HistoryScreen({ onBack }: { onBack: () => void }) {
  const { data, setActiveTab } = useGym();
  const { workouts } = data;
  const unit = data.settings.unit;
  const [openId, setOpenId] = useState<string | null>(null);

  const recent = workouts.filter((w) => daysSince(w.finishedAt) < 30);
  const volume = recent.reduce((n, w) => n + w.totalVolumeKg, 0);
  const prs = workouts.reduce((n, w) => n + (w.prCount || 0), 0);
  const streak = computeStreak(workouts);
  const days = Array.from({ length: 7 }, (_, i) => {
    const ago = 6 - i;
    const date = new Date();
    date.setDate(date.getDate() - ago);
    const kg = workouts
      .filter((w) => daysSince(w.finishedAt) === ago)
      .reduce((n, w) => n + w.totalVolumeKg, 0);
    return {
      label: date.toLocaleDateString('id-ID', { weekday: 'short' }),
      value: Math.round(unit === 'lbs' ? kg * 2.2046226218 : kg),
    };
  });

  return (
    <Screen
      sky="toska"
      zone={
        <>
          <Header
            title="Riwayat sesi"
            sub="30 hari terakhir"
            action={{ label: 'Kembali ke Progres', icon: X, onClick: onBack }}
          />
          <Hero
            value={
              <>
                {recent.length} <Unit>sesi</Unit>
              </>
            }
            text={
              <>
                <b>{computeWeeklyCount(workouts)} sesi minggu ini</b>
                {streak > 1 && `, ${streak} hari beruntun`}. Chart: volume 7 hari dalam {unit}.
              </>
            }
            chart={
              <BarChart
                points={days}
                format={(v) => v.toLocaleString('id-ID')}
                summary={`Volume 7 hari: ${days.map((d) => `${d.label} ${d.value} ${unit}`).join(', ')}`}
              />
            }
          />
        </>
      }
      action={<PrimaryButton onClick={() => setActiveTab('workout')}>Mulai latihan</PrimaryButton>}
    >
      <List title="Ringkasan">
        <Row label="Volume 30 hari" value={formatVolume(volume, unit)} />
        <Row label="PR tercatat" value={prs} />
      </List>
      <List title="Semua sesi" sub={`${workouts.length} sesi`}>
        {byNewest(workouts).map((w) => (
          <SessionRow
            key={w.id}
            session={w}
            open={openId === w.id}
            onToggle={() => setOpenId(openId === w.id ? null : w.id)}
          />
        ))}
        {workouts.length === 0 && (
          <p className="py-2 text-body text-[var(--text-secondary)]">Belum ada sesi tersimpan.</p>
        )}
      </List>
    </Screen>
  );
}

function SessionRow({ session: w, open, onToggle }: { session: WorkoutSession; open: boolean; onToggle: () => void }) {
  const { data, getExerciseById, deleteWorkout, saveWorkoutAsRoutine } = useGym();
  const unit = data.settings.unit;
  return (
    <div>
      <Row
        label={shortName(w.name)}
        below={`${formatDateFull(w.finishedAt)}, ${formatDuration(w.durationSeconds)}, ${w.totalSets} set`}
        tag={w.prCount > 0 ? `${w.prCount} PR` : undefined}
        value={formatVolume(w.totalVolumeKg, unit)}
        expanded={open}
        onClick={onToggle}
      />
      {open && (
        <div className="space-y-2 pb-3">
          {w.exercises.map((e) => (
            <div key={e.id} className="text-sub">
              <p className="font-semibold">{getExerciseById(e.exerciseId)?.name ?? e.exerciseId}</p>
              <p className="text-[var(--text-secondary)] tabular-nums">
                {e.sets.map((s, i) => (
                  <React.Fragment key={s.id}>
                    {i > 0 && ', '}
                    <span className="whitespace-nowrap">
                      {s.type !== 'N' && `${s.type} `}
                      {formatWeight(s.weightKg, unit, false)} × {s.reps}
                      {s.rpe !== undefined && ` RPE ${s.rpe.toLocaleString('id-ID')}`}
                      {s.rir !== undefined && ` RIR ${s.rir.toLocaleString('id-ID')}`}
                      {s.isPR && <b className="font-semibold text-[var(--good)]"> PR</b>}
                    </span>
                  </React.Fragment>
                ))}
              </p>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <SecondaryButton onClick={() => saveWorkoutAsRoutine(w.id)}>Jadikan jadwal</SecondaryButton>
            <SecondaryButton
              tone="danger"
              onClick={() => {
                if (window.confirm('Hapus riwayat sesi ini?')) deleteWorkout(w.id);
              }}
            >
              Hapus
            </SecondaryButton>
          </div>
        </div>
      )}
    </div>
  );
}

const BODY_FIELDS = [
  { key: 'bodyFatPct', label: 'Lemak tubuh', unit: '%' },
  { key: 'chestCm', label: 'Dada', unit: 'cm' },
  { key: 'waistCm', label: 'Pinggang', unit: 'cm' },
  { key: 'armCm', label: 'Lengan', unit: 'cm' },
  { key: 'thighCm', label: 'Paha', unit: 'cm' },
] as const;

/* Berat badanku ke arah mana? */
function BodyScreen({ onBack }: { onBack: () => void }) {
  const { data, addBodyMetric, deleteBodyMetric } = useGym();
  const unit = data.settings.unit;
  const [formOpen, setFormOpen] = useState(false);
  const [date, setDate] = useState(getTodayISO());
  const [form, setForm] = useState<Record<string, string>>({});

  const weights = data.bodyMetrics
    .filter((b) => typeof b.weightKg === 'number')
    .map((b) => ({ label: formatDateShort(b.date), value: round1(kgToDisplay(b.weightKg!, unit)) }))
    .slice(-6);
  const last = weights[weights.length - 1];
  const diff = last ? round1(last.value - weights[0].value) : 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = (key: string) => {
      const v = parseFloat(form[key] ?? '');
      return Number.isFinite(v) ? v : undefined;
    };
    const weight = num('weight');
    const entry = {
      weightKg: weight !== undefined ? displayToKg(weight, unit) : undefined,
      bodyFatPct: num('bodyFatPct'),
      chestCm: num('chestCm'),
      waistCm: num('waistCm'),
      armCm: num('armCm'),
      thighCm: num('thighCm'),
    };
    if (Object.values(entry).every((v) => v === undefined)) return;
    addBodyMetric({ date: date || getTodayISO(), ...entry });
    setForm({});
    setFormOpen(false);
  };

  return (
    <>
      <Screen
        sky="toska"
        zone={
          <>
            <Header
              title="Berat badan"
              sub={weights.length ? `${weights.length} catatan terakhir` : 'Belum ada catatan'}
              action={{ label: 'Kembali ke Progres', icon: X, onClick: onBack }}
            />
            <Hero
              value={
                <>
                  {last ? fmt(last.value) : '–'} <Unit>{unit}</Unit>
                </>
              }
              text={
                !last ? (
                  'Catat berat badan pertamamu untuk melihat arahnya.'
                ) : weights.length === 1 ? (
                  `Baru 1 catatan, ${last.label}.`
                ) : (
                  <>
                    <b>
                      {change(diff)}
                      {diff !== 0 && ` ${fmt(Math.abs(diff))} ${unit}`}
                    </b>{' '}
                    sejak {weights[0].label}.
                  </>
                )
              }
              chart={
                weights.length > 0 && (
                  <LineChart
                    points={weights}
                    format={fmt}
                    summary={`Berat badan: ${weights.map((w) => `${w.label} ${fmt(w.value)} ${unit}`).join(', ')}`}
                  />
                )
              }
            />
          </>
        }
        action={<PrimaryButton onClick={() => setFormOpen(true)}>Catat hari ini</PrimaryButton>}
      >
        <List title="Semua catatan">
          {[...data.bodyMetrics].reverse().map((b) => (
            <div key={b.id} className="flex items-center gap-1">
              <Row
                label={formatDateShort(b.date)}
                below={
                  BODY_FIELDS.filter((f) => b[f.key] !== undefined)
                    .map((f) => `${f.label} ${b[f.key]!.toLocaleString('id-ID')} ${f.unit}`)
                    .join(', ') || undefined
                }
                value={b.weightKg !== undefined ? formatWeight(b.weightKg, unit) : ''}
              />
              <button
                type="button"
                onClick={() => deleteBodyMetric(b.id)}
                aria-label={`Hapus catatan ${formatDateShort(b.date)}`}
                className="-mr-3 flex h-11 w-11 shrink-0 items-center justify-center text-[var(--text-muted)]"
              >
                <Trash size={20} />
              </button>
            </div>
          ))}
          {data.bodyMetrics.length === 0 && (
            <p className="py-2 text-body text-[var(--text-secondary)]">Belum ada catatan.</p>
          )}
        </List>
      </Screen>

      {formOpen && (
        <Sheet title="Catat ukuran tubuh" onClose={() => setFormOpen(false)}>
          <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="min-w-0">
                <span className="mb-1 block text-sub text-[var(--text-secondary)]">Tanggal</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="glass-input w-full rounded-2xl px-3 text-body"
                />
              </label>
              {[{ key: 'weight', label: 'Berat', unit }, ...BODY_FIELDS].map((f) => (
                <label key={f.key} className="min-w-0">
                  <span className="mb-1 block text-sub text-[var(--text-secondary)]">
                    {f.label} ({f.unit})
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    value={form[f.key] ?? ''}
                    onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    className="glass-input w-full rounded-2xl px-3 text-body tabular-nums"
                  />
                </label>
              ))}
            </div>
            <PrimaryButton type="submit">Simpan catatan</PrimaryButton>
          </form>
        </Sheet>
      )}
    </>
  );
}

/* Berapa beban maksimalku untuk 1 repetisi? */
function OneRmScreen({ onBack }: { onBack: () => void }) {
  const { data, openPlateCalcWithWeight } = useGym();
  const unit = data.settings.unit;
  const [weight, setWeight] = useState(unit === 'lbs' ? '135' : '60');
  const [reps, setReps] = useState('8');

  const kg = displayToKg(parseFloat(weight) || 0, unit);
  const count = Math.max(1, parseInt(reps, 10) || 1);
  const epley = estimate1RM(kg, count);

  return (
    <Screen
      sky="toska"
      zone={
        <>
          <Header
            title="Kalkulator 1RM"
            sub="Estimasi beban maksimal 1 repetisi"
            action={{ label: 'Kembali ke Progres', icon: X, onClick: onBack }}
          />
          <Hero
            value={
              <>
                {formatWeight(epley, unit, false)} <Unit>{unit}</Unit>
              </>
            }
            text={`Rumus Epley. Dengan rumus Brzycki: ${formatWeight(estimate1RMBrzycki(kg, count), unit)}.`}
          />
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: `Beban (${unit})`, value: weight, set: setWeight, step: 2.5 },
              { label: 'Repetisi', value: reps, set: setReps, step: 1 },
            ].map((f) => (
              <label key={f.label} className="min-w-0">
                <span className="mb-1 block text-sub text-[var(--ink-hero)]">{f.label}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={f.step}
                  value={f.value}
                  onChange={(e) => f.set(e.target.value)}
                  className="glass-input w-full rounded-2xl bg-[var(--surface-hero)] px-3.5 text-body font-semibold tabular-nums"
                />
              </label>
            ))}
          </div>
        </>
      }
      action={<PrimaryButton onClick={() => openPlateCalcWithWeight(epley)}>Hitung plate</PrimaryButton>}
    >
      <List title="Zona latihan" sub="Persen dari 1RM">
        {[95, 90, 85, 80, 75, 70, 65, 60].map((pct) => (
          <Row
            key={pct}
            label={`${pct}%`}
            sub={`${pct >= 90 ? '1–3' : pct >= 80 ? '4–6' : pct >= 70 ? '8–10' : '12–15'} reps`}
            value={formatWeight((epley * pct) / 100, unit)}
          />
        ))}
      </List>
    </Screen>
  );
}
