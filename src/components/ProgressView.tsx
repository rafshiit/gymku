'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  BookmarkPlus,
  Calculator,
  ChevronDown,
  ChevronUp,
  Clock,
  Plus,
  Scale,
  Trash2,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useGym } from './GymContext';
import {
  computeExerciseBests,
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
} from '@/lib/utils';

type SubTab = 'charts' | 'history' | 'body' | '1rm';

export function ProgressView() {
  const {
    data,
    allExercises,
    getExerciseById,
    deleteWorkout,
    saveWorkoutAsRoutine,
    addBodyMetric,
    deleteBodyMetric,
    openPlateCalcWithWeight,
  } = useGym();

  const unit = data.settings.unit;
  const [subTab, setSubTab] = useState<SubTab>('charts');

  // Exercise progress state
  const trackedExerciseIds = useMemo(() => {
    const ids = new Set<string>();
    for (const w of data.workouts) {
      for (const e of w.exercises) ids.add(e.exerciseId);
    }
    return Array.from(ids);
  }, [data.workouts]);

  const [selectedExId, setSelectedExId] = useState<string>(
    trackedExerciseIds[0] ?? 'bench-press'
  );
  const [metricType, setMetricType] = useState<'e1rm' | 'weight' | 'volume'>('e1rm');
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<string | null>(null);

  // Body metric form
  const [bmDate, setBmDate] = useState(getTodayISO());
  const [bmWeight, setBmWeight] = useState('');
  const [bmFat, setBmFat] = useState('');
  const [bmChest, setBmChest] = useState('');
  const [bmWaist, setBmWaist] = useState('');
  const [bmArm, setBmArm] = useState('');
  const [bmThigh, setBmThigh] = useState('');
  const [showBmForm, setShowBmForm] = useState(false);

  // 1RM Calculator state
  const [calcWeight, setCalcWeight] = useState(unit === 'lbs' ? '135' : '60');
  const [calcReps, setCalcReps] = useState('8');

  const activeExId = trackedExerciseIds.includes(selectedExId)
    ? selectedExId
    : trackedExerciseIds[0] ?? allExercises[0]?.id ?? 'bench-press';

  const exerciseChartData = useMemo(() => {
    const sorted = [...data.workouts].sort(
      (a, b) => new Date(a.finishedAt).getTime() - new Date(b.finishedAt).getTime()
    );
    const points: { date: string; value: number }[] = [];
    for (const w of sorted) {
      const log = w.exercises.find((e) => e.exerciseId === activeExId);
      if (!log) continue;
      const sets = log.sets.filter((s) => s.completed && s.type !== 'W');
      if (sets.length === 0) continue;

      let valKg = 0;
      if (metricType === 'weight') {
        valKg = Math.max(...sets.map((s) => s.weightKg));
      } else if (metricType === 'e1rm') {
        valKg = Math.max(...sets.map((s) => estimate1RM(s.weightKg, s.reps)));
      } else {
        valKg = sets.reduce((acc, s) => acc + s.weightKg * s.reps, 0);
      }

      points.push({
        date: formatDateShort(w.finishedAt),
        value: Math.round(kgToDisplay(valKg, unit) * 10) / 10,
      });
    }
    return points;
  }, [data.workouts, activeExId, metricType, unit]);

  const prBoard = useMemo(() => {
    return trackedExerciseIds
      .map((id) => {
        const ex = getExerciseById(id);
        const best = computeExerciseBests(data.workouts, id);
        return {
          id,
          name: ex?.name ?? id,
          maxWeightKg: best.maxWeightKg,
          maxE1RMKg: best.maxE1RMKg,
        };
      })
      .filter((r) => r.maxWeightKg > 0)
      .sort((a, b) => b.maxE1RMKg - a.maxE1RMKg)
      .slice(0, 6);
  }, [trackedExerciseIds, data.workouts, getExerciseById]);

  const bodyChartData = useMemo(() => {
    return data.bodyMetrics
      .filter((b) => typeof b.weightKg === 'number')
      .map((b) => ({
        date: formatDateShort(b.date),
        weight: Math.round(kgToDisplay(b.weightKg!, unit) * 10) / 10,
        bodyFat: b.bodyFatPct,
      }));
  }, [data.bodyMetrics, unit]);

  const handleSaveBodyMetric = (e: React.FormEvent) => {
    e.preventDefault();
    const wDisplay = parseFloat(bmWeight);
    const hasAny =
      bmWeight || bmFat || bmChest || bmWaist || bmArm || bmThigh;
    if (!hasAny) return;
    addBodyMetric({
      date: bmDate || getTodayISO(),
      weightKg: Number.isFinite(wDisplay) ? displayToKg(wDisplay, unit) : undefined,
      bodyFatPct: bmFat ? parseFloat(bmFat) : undefined,
      chestCm: bmChest ? parseFloat(bmChest) : undefined,
      waistCm: bmWaist ? parseFloat(bmWaist) : undefined,
      armCm: bmArm ? parseFloat(bmArm) : undefined,
      thighCm: bmThigh ? parseFloat(bmThigh) : undefined,
    });
    setBmWeight('');
    setBmFat('');
    setBmChest('');
    setBmWaist('');
    setBmArm('');
    setBmThigh('');
    setShowBmForm(false);
  };

  // 1RM Calc
  const cW = parseFloat(calcWeight) || 0;
  const cR = Math.max(1, parseInt(calcReps, 10) || 1);
  const cWKg = displayToKg(cW, unit);
  const epleyKg = estimate1RM(cWKg, cR);
  const brzyckiKg = estimate1RMBrzycki(cWKg, cR);

  return (
    <div className="animate-float-in space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Progres & Riwayat</h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Pantau perkembangan beban, rekor pribadi, dan metrik tubuhmu.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="glass-card grid grid-cols-4 gap-1 rounded-full p-1">
        {(
          [
            { id: 'charts', label: 'Grafik' },
            { id: 'history', label: 'Riwayat' },
            { id: 'body', label: 'Tubuh' },
            { id: '1rm', label: '1RM' },
          ] as { id: SubTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-full py-2 text-xs font-semibold transition ${
              subTab === t.id
                ? 'bg-[var(--accent)] text-white shadow-md'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* CHARTS TAB */}
      {subTab === 'charts' && (
        <div className="space-y-4">
          <div className="glass-card rounded-[26px] p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1">
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Pilih Gerakan
                </label>
                <select
                  value={activeExId}
                  onChange={(e) => setSelectedExId(e.target.value)}
                  className="glass-input w-full rounded-2xl px-3.5 py-2 text-sm font-semibold sm:max-w-xs"
                >
                  {(trackedExerciseIds.length > 0 ? trackedExerciseIds : ['bench-press']).map((id) => (
                    <option
                      key={id}
                      value={id}
                      className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                    >
                      {getExerciseById(id)?.name ?? id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-1 rounded-full bg-black/5 p-1 dark:bg-white/10">
                {(
                  [
                    { id: 'e1rm', label: 'Est. 1RM' },
                    { id: 'weight', label: 'Beban Maks' },
                    { id: 'volume', label: 'Volume' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetricType(m.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      metricType === m.id
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-white/20 dark:text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {exerciseChartData.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-sm text-[var(--text-muted)]">
                Belum ada data latihan tercatat untuk gerakan ini.
              </div>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={exerciseChartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="progGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                      domain={['dataMin - 5', 'dataMax + 5']}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface-glass-strong)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: '14px',
                        fontSize: '12px',
                        color: 'var(--text-primary)',
                      }}
                      formatter={(val) => [`${val ?? 0} ${unit}`, metricType === 'e1rm' ? 'Est. 1RM' : metricType === 'weight' ? 'Beban Maks' : 'Volume']}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="var(--accent)"
                      strokeWidth={2.5}
                      fill="url(#progGrad)"
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* PR Leaderboard */}
          <div className="glass-card rounded-[26px] p-5">
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
              <Award className="h-4.5 w-4.5 text-amber-500" /> Rekor Pribadi Terbaik
            </h3>
            {prBoard.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">Belum ada PR tercatat.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {prBoard.map((pr, idx) => (
                  <div
                    key={pr.id}
                    className="flex items-center justify-between rounded-2xl bg-[var(--surface-subtle)] p-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-600 dark:text-amber-400">
                        {idx + 1}
                      </span>
                      <span className="truncate text-sm font-semibold">{pr.name}</span>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <div className="font-mono text-sm font-bold">
                        {formatWeight(pr.maxWeightKg, unit)}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        1RM ~{formatWeight(pr.maxE1RMKg, unit)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* HISTORY TAB */}
      {subTab === 'history' && (
        <div className="space-y-3">
          {data.workouts.length === 0 ? (
            <div className="glass-card rounded-[26px] p-10 text-center text-sm text-[var(--text-muted)]">
              Belum ada riwayat sesi latihan.
            </div>
          ) : (
            data.workouts.map((w) => {
              const expanded = expandedWorkoutId === w.id;
              return (
                <div key={w.id} className="glass-card rounded-[24px] p-4">
                  <button
                    type="button"
                    onClick={() => setExpandedWorkoutId(expanded ? null : w.id)}
                    className="flex w-full items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-base font-bold">{w.name}</span>
                        {w.prCount > 0 && (
                          <span className="shrink-0 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                            {w.prCount} PR
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--text-muted)]">
                        <span>{formatDateFull(w.finishedAt)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatDuration(w.durationSeconds)}
                        </span>
                        <span>{formatVolume(w.totalVolumeKg, unit)}</span>
                      </div>
                    </div>
                    {expanded ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-[var(--text-muted)]" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-[var(--text-muted)]" />
                    )}
                  </button>

                  {expanded && (
                    <div className="mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
                      {w.exercises.map((e) => {
                        const ex = getExerciseById(e.exerciseId);
                        return (
                          <div key={e.id} className="rounded-2xl bg-[var(--surface-subtle)] p-3">
                            <div className="mb-1.5 text-sm font-semibold">
                              {ex?.name ?? e.exerciseId}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {e.sets.map((s, idx) => (
                                <span
                                  key={s.id}
                                  className={`rounded-lg px-2 py-1 font-mono text-[11px] ${
                                    s.isPR
                                      ? 'bg-amber-500/20 font-bold text-amber-600 dark:text-amber-300'
                                      : 'bg-black/5 text-[var(--text-secondary)] dark:bg-white/10'
                                  }`}
                                >
                                  {s.type === 'N' ? idx + 1 : s.type}: {kgToDisplay(s.weightKg, unit)}×{s.reps}
                                  {s.rpe ? ` @${s.rpe}` : ''}
                                  {s.isPR ? ' ★' : ''}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => saveWorkoutAsRoutine(w.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)]"
                        >
                          <BookmarkPlus className="h-3.5 w-3.5" /> Simpan jadi Jadwal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Hapus riwayat sesi ini?')) {
                              deleteWorkout(w.id);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Hapus
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* BODY METRICS TAB */}
      {subTab === 'body' && (
        <div className="space-y-4">
          <div className="glass-card rounded-[26px] p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="h-4.5 w-4.5 text-emerald-500" />
                <h3 className="text-base font-bold">Tren Berat Badan ({unit})</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBmForm((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Catat Baru
              </button>
            </div>

            {showBmForm && (
              <form
                onSubmit={handleSaveBodyMetric}
                className="mb-4 rounded-2xl bg-[var(--surface-subtle)] p-3.5 space-y-2.5"
              >
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <label className="text-[11px]">
                    <span className="text-[var(--text-muted)]">Tanggal</span>
                    <input
                      type="date"
                      value={bmDate}
                      onChange={(e) => setBmDate(e.target.value)}
                      className="glass-input mt-0.5 w-full rounded-xl px-2.5 py-1.5 text-xs"
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="text-[var(--text-muted)]">Berat ({unit})</span>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="70.5"
                      value={bmWeight}
                      onChange={(e) => setBmWeight(e.target.value)}
                      className="glass-input mt-0.5 w-full rounded-xl px-2.5 py-1.5 text-xs font-mono"
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="text-[var(--text-muted)]">Body Fat (%)</span>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="16.5"
                      value={bmFat}
                      onChange={(e) => setBmFat(e.target.value)}
                      className="glass-input mt-0.5 w-full rounded-xl px-2.5 py-1.5 text-xs font-mono"
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="text-[var(--text-muted)]">Dada (cm)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={bmChest}
                      onChange={(e) => setBmChest(e.target.value)}
                      className="glass-input mt-0.5 w-full rounded-xl px-2.5 py-1.5 text-xs font-mono"
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="text-[var(--text-muted)]">Pinggang (cm)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={bmWaist}
                      onChange={(e) => setBmWaist(e.target.value)}
                      className="glass-input mt-0.5 w-full rounded-xl px-2.5 py-1.5 text-xs font-mono"
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="text-[var(--text-muted)]">Lengan (cm)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={bmArm}
                      onChange={(e) => setBmArm(e.target.value)}
                      className="glass-input mt-0.5 w-full rounded-xl px-2.5 py-1.5 text-xs font-mono"
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="text-[var(--text-muted)]">Paha (cm)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={bmThigh}
                      onChange={(e) => setBmThigh(e.target.value)}
                      className="glass-input mt-0.5 w-full rounded-xl px-2.5 py-1.5 text-xs font-mono"
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBmForm(false)}
                    className="rounded-xl bg-black/5 px-3 py-1.5 text-xs font-semibold dark:bg-white/10"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            )}

            {bodyChartData.length === 0 ? (
              <div className="flex h-44 items-center justify-center text-sm text-[var(--text-muted)]">
                Belum ada catatan berat badan.
              </div>
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={bodyChartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} domain={['dataMin - 2', 'dataMax + 2']} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface-glass-strong)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: '14px',
                        fontSize: '12px',
                        color: 'var(--text-primary)',
                      }}
                      formatter={(val) => [`${val ?? 0} ${unit}`, 'Berat']}
                    />
                    <Area type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={2.5} fill="url(#bodyGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="glass-card rounded-[26px] p-4 space-y-2">
            <h3 className="px-1 text-sm font-bold">Catatan Ukuran Tubuh</h3>
            {[...data.bodyMetrics].reverse().map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface-subtle)] p-3">
                <div>
                  <div className="text-xs font-semibold">{formatDateShort(b.date)}</div>
                  <div className="mt-0.5 flex flex-wrap gap-x-2.5 text-[11px] text-[var(--text-muted)]">
                    {b.weightKg && <span>BB: <strong className="text-[var(--text-primary)]">{formatWeight(b.weightKg, unit)}</strong></span>}
                    {b.bodyFatPct && <span>BF: {b.bodyFatPct}%</span>}
                    {b.chestCm && <span>Dada: {b.chestCm}cm</span>}
                    {b.waistCm && <span>Pinggang: {b.waistCm}cm</span>}
                    {b.armCm && <span>Lengan: {b.armCm}cm</span>}
                    {b.thighCm && <span>Paha: {b.thighCm}cm</span>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteBodyMetric(b.id)}
                  className="text-[var(--text-muted)] hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 1RM CALCULATOR TAB */}
      {subTab === '1rm' && (
        <div className="glass-card rounded-[26px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-4.5 w-4.5 text-[var(--accent)]" />
              <h3 className="text-base font-bold">Kalkulator 1RM & Zona Latihan</h3>
            </div>
            <button
              type="button"
              onClick={() => openPlateCalcWithWeight(epleyKg)}
              className="rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-[11px] font-semibold text-[var(--accent)]"
            >
              Buka Plate Calc
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Beban ({unit})
              </span>
              <input
                type="number"
                step="2.5"
                value={calcWeight}
                onChange={(e) => setCalcWeight(e.target.value)}
                className="glass-input w-full rounded-2xl px-3.5 py-2.5 font-mono text-lg font-bold"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Repetisi
              </span>
              <input
                type="number"
                min={1}
                max={30}
                value={calcReps}
                onChange={(e) => setCalcReps(e.target.value)}
                className="glass-input w-full rounded-2xl px-3.5 py-2.5 font-mono text-lg font-bold"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[var(--accent-soft)] p-4 text-center">
              <div className="text-[11px] font-semibold text-[var(--accent)]">Epley 1RM</div>
              <div className="mt-1 font-mono text-2xl font-bold">
                {formatWeight(epleyKg, unit)}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--surface-subtle)] p-4 text-center">
              <div className="text-[11px] font-semibold text-[var(--text-muted)]">Brzycki 1RM</div>
              <div className="mt-1 font-mono text-2xl font-bold">
                {formatWeight(brzyckiKg, unit)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[95, 90, 85, 80, 75, 70, 65, 60].map((pct) => (
              <div key={pct} className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
                <div className="text-xs font-bold text-[var(--accent)]">{pct}%</div>
                <div className="mt-0.5 font-mono text-sm font-semibold">
                  {formatWeight((epleyKg * pct) / 100, unit)}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  ~{pct >= 90 ? '1–3' : pct >= 80 ? '4–6' : pct >= 70 ? '8–10' : '12–15'} reps
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
