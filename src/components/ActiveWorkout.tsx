'use client';

import React, { useEffect, useState } from 'react';
import { Check, Plus, X } from '@phosphor-icons/react';
import { ActiveWorkoutDraft, SetType, WorkoutExerciseLog, WorkoutSet } from '@/lib/types';
import {
  computeExerciseBests,
  displayToKg,
  formatDateShort,
  formatDuration,
  formatVolume,
  formatWeight,
  generateId,
  kgToDisplay,
  SET_TYPE_META,
  shortName,
} from '@/lib/utils';
import { ExercisePickerModal } from './ExercisePickerModal';
import { useGym } from './GymContext';
import { RestTimerCard } from './RestTimerFloating';
import { Header, Hero, List, PrimaryButton, Row, Screen, SecondaryButton, Sheet, StepperRow, Unit } from './kit';

const SET_TYPE_CYCLE: SetType[] = ['N', 'W', 'D', 'F'];
const REST_CYCLE = [60, 90, 120, 150];

/* Angka yang bisa diketuk lalu diketik. Menerima koma atau titik. */
function NumberInput({
  value,
  label,
  onChange,
  className,
  placeholder = '0',
}: {
  value: number | undefined;
  label: string;
  onChange: (value: number | undefined) => void;
  className?: string;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? (value === undefined ? '' : String(value).replace('.', ','));
  const shown = text || placeholder;
  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      value={text}
      placeholder={placeholder}
      onFocus={(e) => {
        setDraft(text);
        e.currentTarget.select();
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      onChange={(e) => {
        const raw = e.target.value.replace(/[^\d.,]/g, '');
        setDraft(raw);
        const num = parseFloat(raw.replace(',', '.'));
        onChange(Number.isFinite(num) ? Math.max(0, num) : undefined);
      }}
      style={{ width: `calc(${shown.length - (/[.,]/.test(shown) ? 0.65 : 0)}ch - ${shown.length * 0.025}em)` }}
      className={`box-content bg-transparent tabular-nums outline-none ${className ?? ''}`}
    />
  );
}

function ElapsedTime({ startedAt }: { startedAt: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const update = () =>
      setSeconds(Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)));
    const first = window.setTimeout(update, 0);
    const id = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [startedAt]);
  return <>{formatDuration(seconds)}</>;
}

const setLabel = (set: WorkoutSet, index: number) =>
  set.type === 'N' ? `Set ${index + 1}` : `Set ${index + 1}, ${SET_TYPE_META[set.type].label.toLowerCase()}`;

const optionClass =
  'flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface-hero)] px-4 text-sub active:opacity-70';

export function ActiveWorkout({ draft }: { draft: ActiveWorkoutDraft }) {
  const {
    data,
    getExerciseById,
    updateActiveDraft,
    addExerciseToDraft,
    toggleSetComplete,
    finishActiveWorkout,
    discardActiveWorkout,
    startRestTimer,
    restTimer,
    setInspectExercise,
    openPlateCalcWithWeight,
    pushToast,
  } = useGym();
  const { unit, effortMode, showEffortColumn } = data.settings;

  const [focusExerciseId, setFocusExerciseId] = useState<string | null>(null);
  const [focusSetId, setFocusSetId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);

  const allSets = draft.exercises.flatMap((e) => e.sets);
  const doneCount = allSets.filter((s) => s.completed).length;
  const volumeKg = allSets
    .filter((s) => s.completed && s.type !== 'W')
    .reduce((sum, s) => sum + s.weightKg * s.reps, 0);
  const allDone = allSets.length > 0 && doneCount === allSets.length;

  const log =
    draft.exercises.find((e) => e.id === focusExerciseId) ??
    draft.exercises.find((e) => e.sets.some((s) => !s.completed)) ??
    draft.exercises[0];
  const set =
    log?.sets.find((s) => s.id === focusSetId) ??
    log?.sets.find((s) => !s.completed) ??
    log?.sets[log.sets.length - 1];

  const finish = () => {
    if (doneCount === 0) {
      pushToast({
        title: 'Belum ada set selesai',
        subtitle: 'Selesaikan minimal 1 set sebelum menyimpan sesi.',
        tone: 'warning',
      });
      return;
    }
    finishActiveWorkout();
  };

  const overlays = (
    <>
      <ExercisePickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(ex) => addExerciseToDraft(ex.id)}
        alreadySelectedIds={draft.exercises.map((e) => e.exerciseId)}
      />
      {sessionOpen && (
        <Sheet title="Akhiri sesi" onClose={() => setSessionOpen(false)}>
          <label className="block">
            <span className="mb-1 block text-sub text-[var(--text-secondary)]">Nama sesi</span>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => updateActiveDraft((d) => ({ ...d, name: e.target.value }))}
              placeholder="Nama sesi latihan"
              className="glass-input w-full rounded-2xl px-3.5 text-body"
            />
          </label>
          <div className="divide-y divide-[var(--border-subtle)]">
            <Row label="Durasi" value={<ElapsedTime startedAt={draft.startedAt} />} />
            <Row label="Set selesai" value={`${doneCount} dari ${allSets.length}`} />
            <Row label="Volume" value={formatVolume(volumeKg, unit)} />
          </div>
          <PrimaryButton onClick={finish}>Simpan sesi</PrimaryButton>
          <SecondaryButton
            tone="danger"
            onClick={() => {
              if (window.confirm('Batalkan sesi latihan yang sedang berjalan?')) discardActiveWorkout();
            }}
          >
            Batalkan sesi
          </SecondaryButton>
        </Sheet>
      )}
    </>
  );

  const sessionAction = { label: 'Akhiri sesi', icon: X, onClick: () => setSessionOpen(true) };

  if (!log || !set) {
    return (
      <>
        <Screen
          sky="ungu"
          zone={
            <>
              <Header title={shortName(draft.name)} sub="Sesi baru dimulai" action={sessionAction} />
              <Hero
                value={
                  <>
                    0 <Unit>gerakan</Unit>
                  </>
                }
                text="Tambah gerakan pertama untuk mulai mencatat set."
              />
              <RestTimerCard tilt={1.5} />
            </>
          }
          action={
            <PrimaryButton icon={Plus} onClick={() => setPickerOpen(true)}>
              Tambah gerakan
            </PrimaryButton>
          }
        />
        {overlays}
      </>
    );
  }

  const exercise = getExerciseById(log.exerciseId);
  const best = computeExerciseBests(data.workouts, log.exerciseId);
  const setIndex = log.sets.indexOf(set);
  const exerciseIndex = draft.exercises.indexOf(log);
  const previous = best.lastSets[setIndex];
  const lastDate = best.lastDate ? formatDateShort(best.lastDate) : null;
  const showWeight = (kg: number) => formatWeight(kg, unit, false);
  const saveSession = allDone && focusSetId === null;

  const patchLog = (patch: (log: WorkoutExerciseLog) => WorkoutExerciseLog) =>
    updateActiveDraft((d) => ({
      ...d,
      exercises: d.exercises.map((e) => (e.id === log.id ? patch(e) : e)),
    }));
  const patchSet = (patch: Partial<WorkoutSet>) =>
    patchLog((e) => ({ ...e, sets: e.sets.map((s) => (s.id === set.id ? { ...s, ...patch } : s)) }));

  const weightStep = unit === 'lbs' ? 5 : 2.5;
  const stepWeight = (dir: 1 | -1) =>
    patchSet({
      weightKg: displayToKg(Math.max(0, kgToDisplay(set.weightKg, unit) + dir * weightStep), unit),
    });

  const completeSet = () => {
    toggleSetComplete(log.id, set.id);
    setFocusSetId(null);
    const finishesExercise = !set.completed && log.sets.every((s) => s.completed || s.id === set.id);
    if (finishesExercise) setFocusExerciseId(null);
  };

  const others = draft.exercises.filter((e) => e !== log);
  const nextLog = draft.exercises.find((e) => e !== log && e.sets.some((s) => !s.completed));

  return (
    <>
      <Screen
        sky="ungu"
        zone={
          <>
            <Header
              title={exercise?.name ?? log.exerciseId}
              sub={`${shortName(draft.name)}, gerakan ${exerciseIndex + 1} dari ${draft.exercises.length}`}
              action={sessionAction}
            />
            <Hero
              value={
                <span className="flex items-baseline gap-[0.25ch] whitespace-nowrap">
                  <NumberInput
                    key={`w-${set.id}`}
                    label={`Beban dalam ${unit}`}
                    value={kgToDisplay(set.weightKg, unit)}
                    onChange={(v) => patchSet({ weightKg: displayToKg(v ?? 0, unit) })}
                    className="min-w-11 font-bold"
                  />
                  <Unit>{unit} ×</Unit>
                  <NumberInput
                    key={`r-${set.id}`}
                    label="Repetisi"
                    value={set.reps}
                    onChange={(v) => patchSet({ reps: Math.floor(v ?? 0) })}
                    className="min-w-11 font-bold"
                  />
                </span>
              }
              text={
                saveSession ? (
                  <>
                    <b>Semua set selesai.</b> Simpan sesi untuk mencatatnya di riwayat.
                  </>
                ) : (
                  <>
                    <b>
                      Set {setIndex + 1} dari {log.sets.length}.
                    </b>{' '}
                    {previous
                      ? `Set yang sama ${lastDate}: ${formatWeight(previous.weightKg, unit)} × ${previous.reps}.`
                      : 'Belum ada catatan sebelumnya untuk set ini.'}
                  </>
                )
              }
            />
            <StepperRow
              items={[
                {
                  label: 'Beban',
                  step: `${showWeight(displayToKg(weightStep, unit))} ${unit}`,
                  onMinus: () => stepWeight(-1),
                  onPlus: () => stepWeight(1),
                },
                {
                  label: 'Reps',
                  step: '1',
                  onMinus: () => patchSet({ reps: Math.max(0, set.reps - 1) }),
                  onPlus: () => patchSet({ reps: set.reps + 1 }),
                },
              ]}
            />
            <div className="k-scroll shrink-0" role="group" aria-label="Opsi set">
              {showEffortColumn && (
                <label className={optionClass}>
                  {effortMode.toUpperCase()}
                  <NumberInput
                    key={`e-${set.id}-${effortMode}`}
                    label={effortMode.toUpperCase()}
                    placeholder="–"
                    value={effortMode === 'rpe' ? set.rpe : set.rir}
                    onChange={(v) => patchSet(effortMode === 'rpe' ? { rpe: v } : { rir: v })}
                    className="h-11 min-w-[2ch] text-center text-body font-semibold"
                  />
                </label>
              )}
              <button
                type="button"
                className={optionClass}
                aria-label={`Tipe set: ${SET_TYPE_META[set.type].label}. Ketuk untuk ganti`}
                onClick={() =>
                  patchSet({
                    type: SET_TYPE_CYCLE[(SET_TYPE_CYCLE.indexOf(set.type) + 1) % SET_TYPE_CYCLE.length],
                  })
                }
              >
                {SET_TYPE_META[set.type].label}
              </button>
              <button
                type="button"
                className={optionClass}
                aria-label={`Durasi istirahat ${log.restSeconds} detik. Ketuk untuk ganti`}
                onClick={() =>
                  patchLog((e) => ({
                    ...e,
                    restSeconds: REST_CYCLE[(REST_CYCLE.indexOf(e.restSeconds) + 1) % REST_CYCLE.length],
                  }))
                }
              >
                Istirahat {log.restSeconds} dtk
              </button>
              {!restTimer.active && (
                <button
                  type="button"
                  className={optionClass}
                  onClick={() => startRestTimer(log.restSeconds, exercise?.name)}
                >
                  Mulai timer
                </button>
              )}
              <button
                type="button"
                className={optionClass}
                onClick={() => openPlateCalcWithWeight(set.weightKg || 60)}
              >
                Hitung plate
              </button>
            </div>
            <RestTimerCard tilt={1.5} />
          </>
        }
        action={
          saveSession ? (
            <PrimaryButton icon={Check} onClick={finish}>
              Simpan sesi
            </PrimaryButton>
          ) : (
            <PrimaryButton icon={set.completed ? undefined : Check} onClick={completeSet}>
              {set.completed ? `Batalkan set ${setIndex + 1}` : `Selesai set ${setIndex + 1}`}
            </PrimaryButton>
          )
        }
      >
        <div>
          <List
            title="Set hari ini"
            sub={best.maxWeightKg > 0 ? `PR ${formatWeight(best.maxWeightKg, unit)}` : undefined}
          >
            {log.sets.map((s, i) => {
              const last = best.lastSets[i];
              const active = s.id === set.id && !saveSession;
              return (
                <Row
                  key={s.id}
                  label={setLabel(s, i)}
                  sub={lastDate ? `${lastDate}: ${last ? `${showWeight(last.weightKg)} × ${last.reps}` : 'tidak ada'}` : undefined}
                  tag={s.isPR ? 'PR' : undefined}
                  value={s.completed ? `${showWeight(s.weightKg)} × ${s.reps}` : active ? 'Berikutnya' : 'Belum'}
                  status={active ? 'aktif' : s.completed ? undefined : 'nanti'}
                  onClick={() => {
                    setFocusExerciseId(log.id);
                    setFocusSetId(s.id);
                  }}
                />
              );
            })}
          </List>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <SecondaryButton
              onClick={() =>
                patchLog((e) => {
                  const last = e.sets[e.sets.length - 1];
                  return {
                    ...e,
                    sets: [
                      ...e.sets,
                      {
                        id: generateId('set'),
                        weightKg: last?.weightKg ?? 0,
                        reps: last?.reps ?? 10,
                        type: 'N',
                        completed: false,
                      },
                    ],
                  };
                })
              }
            >
              Tambah set
            </SecondaryButton>
            <SecondaryButton
              disabled={log.sets.length <= 1}
              className="disabled:opacity-40"
              onClick={() => patchLog((e) => ({ ...e, sets: e.sets.slice(0, -1) }))}
            >
              Hapus set terakhir
            </SecondaryButton>
            <SecondaryButton onClick={() => exercise && setInspectExercise(exercise)}>Lihat panduan</SecondaryButton>
            <SecondaryButton
              tone="danger"
              onClick={() => {
                updateActiveDraft((d) => ({ ...d, exercises: d.exercises.filter((e) => e.id !== log.id) }));
                setFocusExerciseId(null);
                setFocusSetId(null);
              }}
            >
              Hapus gerakan
            </SecondaryButton>
          </div>
        </div>

        <div>
          <List title="Gerakan lain" sub={<ElapsedTime startedAt={draft.startedAt} />}>
            {others.map((e) => {
              const done = e.sets.filter((s) => s.completed).length;
              const first = e.sets[0];
              return (
                <Row
                  key={e.id}
                  label={getExerciseById(e.exerciseId)?.name ?? e.exerciseId}
                  below={
                    done === e.sets.length
                      ? 'Selesai'
                      : done > 0
                        ? `${done} dari ${e.sets.length} set selesai`
                        : e === nextLog
                          ? 'Setelah ini'
                          : 'Belum mulai'
                  }
                  value={`${e.sets.length} × ${first?.reps ?? 0}, ${formatWeight(first?.weightKg ?? 0, unit)}`}
                  status={done === e.sets.length ? 'nanti' : undefined}
                  onClick={() => {
                    setFocusExerciseId(e.id);
                    setFocusSetId(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              );
            })}
          </List>
          <SecondaryButton className="mt-2 w-full" onClick={() => setPickerOpen(true)}>
            <Plus size={20} /> Tambah gerakan
          </SecondaryButton>
        </div>
      </Screen>
      {overlays}
    </>
  );
}
