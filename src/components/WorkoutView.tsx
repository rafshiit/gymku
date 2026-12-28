'use client';

import React, { useEffect, useState } from 'react';
import {
  Award,
  Calculator,
  Check,
  Clock,
  Copy,
  Dumbbell,
  Edit3,
  Play,
  Plus,
  Timer,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useGym } from './GymContext';
import {
  computeExerciseBests,
  displayToKg,
  formatDuration,
  formatVolume,
  formatWeight,
  generateId,
  kgToDisplay,
  MUSCLE_LABELS,
  SET_TYPE_META,
} from '@/lib/utils';
import { ExerciseIllustration } from './ExerciseIllustration';
import { ExercisePickerModal } from './ExercisePickerModal';
import { Routine, RoutineExercise, SetType } from '@/lib/types';

const ROUTINE_COLORS = ['#3b82f6', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];
const SET_TYPE_CYCLE: SetType[] = ['N', 'W', 'D', 'F'];

export function WorkoutView() {
  const {
    data,
    getExerciseById,
    startEmptyWorkout,
    startRoutineWorkout,
    discardActiveWorkout,
    updateActiveDraft,
    addExerciseToDraft,
    toggleSetComplete,
    finishActiveWorkout,
    lastFinishedSession,
    clearLastFinishedSession,
    saveRoutine,
    deleteRoutine,
    duplicateRoutine,
    startRestTimer,
    setInspectExercise,
    openPlateCalcWithWeight,
    pushToast,
  } = useGym();

  const unit = data.settings.unit;
  const draft = data.activeDraft;

  const [elapsedSec, setElapsedSec] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [routineEditorOpen, setRoutineEditorOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);

  // Live workout elapsed timer
  useEffect(() => {
    if (!draft) return;
    const update = () => {
      const diff = Math.floor((Date.now() - new Date(draft.startedAt).getTime()) / 1000);
      setElapsedSec(Math.max(0, diff));
    };
    const initId = window.setTimeout(update, 0);
    const id = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(id);
    };
  }, [draft]);

  const handleFinish = () => {
    if (!draft) return;
    const completedCount = draft.exercises.reduce(
      (acc, e) => acc + e.sets.filter((s) => s.completed).length,
      0
    );
    if (completedCount === 0) {
      pushToast({
        title: 'Belum ada set selesai',
        subtitle: 'Centang minimal 1 set sebelum menyimpan sesi.',
        tone: 'warning',
      });
      return;
    }
    finishActiveWorkout();
  };

  // Summary screen after finishing
  if (lastFinishedSession && !draft) {
    return (
      <div className="animate-float-in mx-auto max-w-lg py-6">
        <div className="glass-card rounded-[32px] p-6 text-center sm:p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-xl">
            <Trophy className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Sesi Selesai! Hebat!</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{lastFinishedSession.name}</p>

          <div className="mt-6 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[var(--surface-subtle)] p-3">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Durasi</div>
              <div className="mt-1 text-base font-bold">
                {formatDuration(lastFinishedSession.durationSeconds)}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--surface-subtle)] p-3">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Volume</div>
              <div className="mt-1 text-base font-bold">
                {formatVolume(lastFinishedSession.totalVolumeKg, unit)}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--surface-subtle)] p-3">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">PR Baru</div>
              <div className="mt-1 text-base font-bold text-amber-500">
                {lastFinishedSession.prCount}
              </div>
            </div>
          </div>

          <div className="mt-5 text-left">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Ringkasan Latihan ({lastFinishedSession.totalSets} set)
            </h3>
            <div className="space-y-1.5">
              {lastFinishedSession.exercises.map((e) => {
                const ex = getExerciseById(e.exerciseId);
                return (
                  <div
                    key={e.id}
                    className="flex items-center justify-between rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-sm"
                  >
                    <span className="font-medium truncate">{ex?.name ?? e.exerciseId}</span>
                    <span className="shrink-0 text-xs text-[var(--text-muted)]">
                      {e.sets.length} set
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={clearLastFinishedSession}
            className="mt-6 w-full rounded-2xl bg-[var(--accent)] py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            Selesai
          </button>
        </div>
      </div>
    );
  }

  // Active workout logger view
  if (draft) {
    const completedSets = draft.exercises.reduce(
      (acc, e) => acc + e.sets.filter((s) => s.completed).length,
      0
    );
    const totalVolumeKg = draft.exercises.reduce(
      (acc, e) =>
        acc +
        e.sets
          .filter((s) => s.completed && s.type !== 'W')
          .reduce((sAcc, s) => sAcc + s.weightKg * s.reps, 0),
      0
    );

    return (
      <div className="animate-float-in space-y-4">
        {/* Sticky Top Session Bar */}
        <div className="glass-strong rounded-[26px] p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Sesi Aktif • <span className="font-mono">{formatDuration(elapsedSec)}</span>
              </div>
              <input
                type="text"
                value={draft.name}
                onChange={(e) =>
                  updateActiveDraft((d) => ({ ...d, name: e.target.value }))
                }
                className="mt-1 w-full bg-transparent text-xl font-bold tracking-tight focus:outline-none"
                placeholder="Nama sesi latihan"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openPlateCalcWithWeight(draft.exercises[0]?.sets[0]?.weightKg ?? 60)}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black/5 text-[var(--text-secondary)] transition hover:bg-black/10 dark:bg-white/10"
                title="Kalkulator Plate"
              >
                <Calculator className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={() => startRestTimer(data.settings.defaultRestSeconds)}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black/5 text-[var(--text-secondary)] transition hover:bg-black/10 dark:bg-white/10"
                title="Mulai Timer Istirahat"
              >
                <Timer className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex items-center gap-1.5 rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-[0.98]"
              >
                <Check className="h-4 w-4" /> Selesai
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span className="rounded-full bg-black/5 px-2.5 py-1 font-medium dark:bg-white/10">
              {completedSets} set selesai
            </span>
            <span className="rounded-full bg-black/5 px-2.5 py-1 font-medium dark:bg-white/10">
              Volume: {formatVolume(totalVolumeKg, unit)}
            </span>
            <span className="rounded-full bg-black/5 px-2.5 py-1 font-medium dark:bg-white/10">
              {draft.exercises.length} gerakan
            </span>
          </div>
        </div>

        {/* Exercise Cards */}
        {draft.exercises.map((exLog) => {
          const exInfo = getExerciseById(exLog.exerciseId);
          const best = computeExerciseBests(data.workouts, exLog.exerciseId);

          return (
            <div key={exLog.id} className="glass-card rounded-[26px] p-4 sm:p-5">
              {/* Exercise Header */}
              <div className="mb-3 flex items-center gap-3">
                {exInfo && (
                  <button
                    type="button"
                    onClick={() => setInspectExercise(exInfo)}
                    className="h-14 w-14 shrink-0 transition hover:scale-105"
                    title="Lihat ilustrasi & panduan"
                  >
                    <ExerciseIllustration pattern={exInfo.pattern} muscle={exInfo.muscle} compact />
                  </button>
                )}
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => exInfo && setInspectExercise(exInfo)}
                    className="truncate text-left text-base font-bold hover:text-[var(--accent)] transition"
                  >
                    {exInfo?.name ?? exLog.exerciseId}
                  </button>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--text-muted)]">
                    <span>{exInfo ? MUSCLE_LABELS[exInfo.muscle] : ''}</span>
                    {best.maxWeightKg > 0 && (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <Award className="h-3 w-3" /> PR {formatWeight(best.maxWeightKg, unit)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const next =
                          exLog.restSeconds === 60
                            ? 90
                            : exLog.restSeconds === 90
                              ? 120
                              : exLog.restSeconds === 120
                                ? 150
                                : 60;
                        updateActiveDraft((d) => ({
                          ...d,
                          exercises: d.exercises.map((e) =>
                            e.id === exLog.id ? { ...e, restSeconds: next } : e
                          ),
                        }));
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2 py-0.5 font-medium hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] dark:bg-white/10"
                      title="Ubah durasi istirahat"
                    >
                      <Timer className="h-2.5 w-2.5" /> {exLog.restSeconds}d
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateActiveDraft((d) => ({
                      ...d,
                      exercises: d.exercises.filter((e) => e.id !== exLog.id),
                    }))
                  }
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-500"
                  aria-label="Hapus latihan dari sesi"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Column headers */}
              <div
                className={`mb-1.5 grid items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)] ${
                  data.settings.showEffortColumn
                    ? 'grid-cols-[34px_1fr_68px_56px_46px_38px]'
                    : 'grid-cols-[34px_1fr_76px_64px_38px]'
                }`}
              >
                <span className="text-center">Set</span>
                <span>Sebelumnya</span>
                <span className="text-center">{unit}</span>
                <span className="text-center">Reps</span>
                {data.settings.showEffortColumn && (
                  <span className="text-center uppercase">{data.settings.effortMode}</span>
                )}
                <span className="text-center">OK</span>
              </div>

              {/* Set rows */}
              <div className="space-y-1.5">
                {exLog.sets.map((set, idx) => {
                  const prevSet = best.lastSets[idx];
                  const typeMeta = SET_TYPE_META[set.type];
                  return (
                    <div
                      key={set.id}
                      className={`grid items-center gap-1.5 rounded-2xl p-1.5 transition ${
                        set.completed
                          ? 'bg-emerald-500/12 ring-1 ring-emerald-500/30'
                          : 'bg-[var(--surface-subtle)]'
                      } ${
                        data.settings.showEffortColumn
                          ? 'grid-cols-[34px_1fr_68px_56px_46px_38px]'
                          : 'grid-cols-[34px_1fr_76px_64px_38px]'
                      }`}
                    >
                      {/* Set # / Type toggle */}
                      <button
                        type="button"
                        onClick={() => {
                          const nextType =
                            SET_TYPE_CYCLE[(SET_TYPE_CYCLE.indexOf(set.type) + 1) % SET_TYPE_CYCLE.length];
                          updateActiveDraft((d) => ({
                            ...d,
                            exercises: d.exercises.map((e) =>
                              e.id === exLog.id
                                ? {
                                    ...e,
                                    sets: e.sets.map((s) =>
                                      s.id === set.id ? { ...s, type: nextType } : s
                                    ),
                                  }
                                : e
                            ),
                          }));
                        }}
                        className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition ${typeMeta.colorClass}`}
                        title={`Tipe: ${typeMeta.label} (klik untuk ganti)`}
                      >
                        {set.type === 'N' ? idx + 1 : set.type}
                      </button>

                      {/* Previous */}
                      <div className="min-w-0 truncate text-[11px] text-[var(--text-muted)]">
                        {prevSet
                          ? `${kgToDisplay(prevSet.weightKg, unit)}×${prevSet.reps}`
                          : '—'}
                        {set.isPR && (
                          <span className="ml-1 inline-flex items-center rounded bg-amber-500/20 px-1 text-[9px] font-bold text-amber-600 dark:text-amber-400">
                            PR
                          </span>
                        )}
                      </div>

                      {/* Weight Input */}
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        value={set.weightKg === 0 ? '' : kgToDisplay(set.weightKg, unit)}
                        placeholder="0"
                        onChange={(e) => {
                          const num = parseFloat(e.target.value);
                          const kg = Number.isFinite(num) ? displayToKg(num, unit) : 0;
                          updateActiveDraft((d) => ({
                            ...d,
                            exercises: d.exercises.map((e) =>
                              e.id === exLog.id
                                ? {
                                    ...e,
                                    sets: e.sets.map((s) =>
                                      s.id === set.id ? { ...s, weightKg: Math.max(0, kg) } : s
                                    ),
                                  }
                                : e
                            ),
                          }));
                        }}
                        className="glass-input h-8 w-full rounded-xl px-1.5 text-center font-mono text-sm font-semibold"
                      />

                      {/* Reps Input */}
                      <input
                        type="number"
                        inputMode="numeric"
                        value={set.reps === 0 ? '' : set.reps}
                        placeholder="0"
                        onChange={(e) => {
                          const num = parseInt(e.target.value, 10);
                          updateActiveDraft((d) => ({
                            ...d,
                            exercises: d.exercises.map((e) =>
                              e.id === exLog.id
                                ? {
                                    ...e,
                                    sets: e.sets.map((s) =>
                                      s.id === set.id
                                        ? { ...s, reps: Number.isFinite(num) ? Math.max(0, num) : 0 }
                                        : s
                                    ),
                                  }
                                : e
                            ),
                          }));
                        }}
                        className="glass-input h-8 w-full rounded-xl px-1.5 text-center font-mono text-sm font-semibold"
                      />

                      {/* RPE / RIR */}
                      {data.settings.showEffortColumn && (
                        <input
                          type="number"
                          inputMode="decimal"
                          step="0.5"
                          placeholder="—"
                          value={
                            data.settings.effortMode === 'rpe'
                              ? (set.rpe ?? '')
                              : (set.rir ?? '')
                          }
                          onChange={(e) => {
                            const val = e.target.value === '' ? undefined : parseFloat(e.target.value);
                            updateActiveDraft((d) => ({
                              ...d,
                              exercises: d.exercises.map((e) =>
                                e.id === exLog.id
                                  ? {
                                      ...e,
                                      sets: e.sets.map((s) =>
                                        s.id === set.id
                                          ? data.settings.effortMode === 'rpe'
                                            ? { ...s, rpe: val }
                                            : { ...s, rir: val }
                                          : s
                                      ),
                                    }
                                  : e
                              ),
                            }));
                          }}
                          className="glass-input h-8 w-full rounded-xl px-1 text-center font-mono text-xs font-medium"
                        />
                      )}

                      {/* Complete checkbox */}
                      <button
                        type="button"
                        onClick={() => toggleSetComplete(exLog.id, set.id)}
                        className={`flex h-8 w-8 items-center justify-center rounded-xl transition active:scale-90 ${
                          set.completed
                            ? 'bg-emerald-500 text-white shadow-sm'
                            : 'bg-black/8 text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] dark:bg-white/10'
                        }`}
                        aria-label={set.completed ? 'Batal selesai' : 'Tandai selesai'}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Add / Remove Set Footer */}
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const last = exLog.sets[exLog.sets.length - 1];
                    updateActiveDraft((d) => ({
                      ...d,
                      exercises: d.exercises.map((e) =>
                        e.id === exLog.id
                          ? {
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
                            }
                          : e
                      ),
                    }));
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-black/5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] dark:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Set
                </button>
                {exLog.sets.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveDraft((d) => ({
                        ...d,
                        exercises: d.exercises.map((e) =>
                          e.id === exLog.id
                            ? { ...e, sets: e.sets.slice(0, -1) }
                            : e
                        ),
                      }))
                    }
                    className="rounded-xl bg-black/5 px-3 py-2 text-xs font-semibold text-[var(--text-muted)] transition hover:bg-rose-500/15 hover:text-rose-500 dark:bg-white/10"
                  >
                    Hapus Set
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Add Exercise & Cancel buttons */}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] py-3.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.99]"
          >
            <Plus className="h-4.5 w-4.5" /> Tambah Latihan
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Batalkan sesi latihan yang sedang berjalan?')) {
                discardActiveWorkout();
              }
            }}
            className="rounded-2xl bg-rose-500/15 px-5 py-3.5 text-sm font-semibold text-rose-500 transition hover:bg-rose-500/25"
          >
            Batalkan Sesi
          </button>
        </div>

        <ExercisePickerModal
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          onSelect={(ex) => addExerciseToDraft(ex.id)}
          alreadySelectedIds={draft.exercises.map((e) => e.exerciseId)}
        />
      </div>
    );
  }

  // No Active Workout: show Start & Routine Templates
  return (
    <div className="animate-float-in space-y-5">
      {/* Header CTA */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Mulai Latihan</h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            Pilih jadwal latihanmu atau mulai sesi bebas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openPlateCalcWithWeight(60)}
            className="glass-card flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold hover:brightness-105"
          >
            <Calculator className="h-3.5 w-3.5 text-[var(--accent)]" /> Plate Calc
          </button>
          <button
            type="button"
            onClick={startEmptyWorkout}
            className="flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" /> Latihan Kosong
          </button>
        </div>
      </div>

      {/* Routines Section */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Jadwal & Template ({data.routines.length})</h2>
        <button
          type="button"
          onClick={() => {
            setEditingRoutine(null);
            setRoutineEditorOpen(true);
          }}
          className="inline-flex items-center gap-1 rounded-full bg-black/5 px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] dark:bg-white/10"
        >
          <Plus className="h-3.5 w-3.5" /> Buat Jadwal
        </button>
      </div>

      {data.routines.length === 0 ? (
        <div className="glass-card rounded-[26px] p-8 text-center">
          <Dumbbell className="mx-auto h-10 w-10 text-[var(--text-muted)]" />
          <p className="mt-3 text-sm font-medium">Belum ada template jadwal.</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Buat jadwal Push/Pull/Legs atau mulai latihan kosong sekarang.
          </p>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {data.routines.map((rt) => (
            <div key={rt.id} className="glass-card flex flex-col justify-between rounded-[26px] p-5">
              <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full shadow-sm"
                      style={{ backgroundColor: rt.color }}
                    />
                    <h3 className="truncate text-base font-bold">{rt.name}</h3>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoutine(rt);
                        setRoutineEditorOpen(true);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/10"
                      title="Edit jadwal"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateRoutine(rt.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/10"
                      title="Duplikasi"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Hapus jadwal "${rt.name}"?`)) {
                          deleteRoutine(rt.id);
                        }
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-500"
                      title="Hapus"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {rt.description && (
                  <p className="mb-3 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {rt.description}
                  </p>
                )}

                <div className="mb-3 space-y-1">
                  {rt.exercises.slice(0, 4).map((re) => {
                    const ex = getExerciseById(re.exerciseId);
                    return (
                      <div
                        key={re.id}
                        className="flex items-center justify-between text-xs text-[var(--text-secondary)]"
                      >
                        <span className="truncate">{ex?.name ?? re.exerciseId}</span>
                        <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
                          {re.targetSets}×{re.targetReps}
                        </span>
                      </div>
                    );
                  })}
                  {rt.exercises.length > 4 && (
                    <div className="text-[11px] text-[var(--text-muted)]">
                      +{rt.exercises.length - 4} latihan lainnya
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5" /> ±{rt.estimatedMinutes} mnt • {rt.exercises.length} gerakan
                </span>
                <button
                  type="button"
                  onClick={() => startRoutineWorkout(rt.id)}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:brightness-110 active:scale-[0.97]"
                  style={{ backgroundColor: rt.color }}
                >
                  <Play className="h-3 w-3 fill-current" /> Mulai
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Routine Editor Modal */}
      {routineEditorOpen && (
        <RoutineEditorModal
          initial={editingRoutine}
          onClose={() => setRoutineEditorOpen(false)}
          onSave={(payload) => {
            saveRoutine(payload);
            setRoutineEditorOpen(false);
          }}
        />
      )}
    </div>
  );
}

interface RoutineEditorModalProps {
  initial: Routine | null;
  onClose: () => void;
  onSave: (routine: Omit<Routine, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
}

function RoutineEditorModal({ initial, onClose, onSave }: RoutineEditorModalProps) {
  const { getExerciseById, data } = useGym();
  const unit = data.settings.unit;

  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [color, setColor] = useState(initial?.color ?? ROUTINE_COLORS[0]);
  const [estimatedMinutes, setEstimatedMinutes] = useState(initial?.estimatedMinutes ?? 50);
  const [exercises, setExercises] = useState<RoutineExercise[]>(initial?.exercises ?? []);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: initial?.id,
      name: name.trim(),
      description: description.trim(),
      color,
      estimatedMinutes: Math.max(10, Number(estimatedMinutes) || 45),
      exercises,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong safe-modal-sheet animate-float-in flex w-full max-w-lg flex-col rounded-t-[28px] p-5 sm:rounded-[28px]"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {initial ? 'Edit Jadwal Latihan' : 'Buat Jadwal Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Nama Jadwal *
            </label>
            <input
              type="text"
              required
              placeholder="Mis. Push Day, Full Body A"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Deskripsi Singkat
            </label>
            <input
              type="text"
              placeholder="Fokus otot atau catatan jadwal..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Warna</span>
              <div className="flex items-center gap-2">
                {ROUTINE_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`h-6 w-6 rounded-full transition ${
                      color === c ? 'ring-2 ring-offset-2 ring-[var(--text-primary)] scale-110' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <label className="w-28">
              <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Est. Menit
              </span>
              <input
                type="number"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="glass-input w-full rounded-xl px-3 py-1.5 text-sm font-semibold"
              />
            </label>
          </div>

          <div className="pt-2">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Daftar Latihan ({exercises.length})
              </span>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]"
              >
                <Plus className="h-3 w-3" /> Tambah Gerakan
              </button>
            </div>

            <div className="space-y-2">
              {exercises.map((re) => {
                const ex = getExerciseById(re.exerciseId);
                return (
                  <div key={re.id} className="rounded-2xl bg-[var(--surface-subtle)] p-2.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">
                        {ex?.name ?? re.exerciseId}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExercises((prev) => prev.filter((item) => item.id !== re.id))
                        }
                        className="text-[var(--text-muted)] hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                      <label>
                        <span className="text-[var(--text-muted)]">Set</span>
                        <input
                          type="number"
                          min={1}
                          value={re.targetSets}
                          onChange={(e) =>
                            setExercises((prev) =>
                              prev.map((item) =>
                                item.id === re.id
                                  ? { ...item, targetSets: Math.max(1, Number(e.target.value) || 1) }
                                  : item
                              )
                            )
                          }
                          className="glass-input mt-0.5 w-full rounded-lg px-2 py-1 text-center font-mono"
                        />
                      </label>
                      <label>
                        <span className="text-[var(--text-muted)]">Reps</span>
                        <input
                          type="text"
                          value={re.targetReps}
                          onChange={(e) =>
                            setExercises((prev) =>
                              prev.map((item) =>
                                item.id === re.id ? { ...item, targetReps: e.target.value } : item
                              )
                            )
                          }
                          className="glass-input mt-0.5 w-full rounded-lg px-2 py-1 text-center font-mono"
                        />
                      </label>
                      <label>
                        <span className="text-[var(--text-muted)]">{unit}</span>
                        <input
                          type="number"
                          step="0.5"
                          value={kgToDisplay(re.defaultWeightKg, unit)}
                          onChange={(e) =>
                            setExercises((prev) =>
                              prev.map((item) =>
                                item.id === re.id
                                  ? { ...item, defaultWeightKg: displayToKg(Number(e.target.value) || 0, unit) }
                                  : item
                              )
                            )
                          }
                          className="glass-input mt-0.5 w-full rounded-lg px-2 py-1 text-center font-mono"
                        />
                      </label>
                      <label>
                        <span className="text-[var(--text-muted)]">Rest (d)</span>
                        <input
                          type="number"
                          step="15"
                          value={re.restSeconds}
                          onChange={(e) =>
                            setExercises((prev) =>
                              prev.map((item) =>
                                item.id === re.id
                                  ? { ...item, restSeconds: Math.max(15, Number(e.target.value) || 60) }
                                  : item
                              )
                            )
                          }
                          className="glass-input mt-0.5 w-full rounded-lg px-2 py-1 text-center font-mono"
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
              {exercises.length === 0 && (
                <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                  Klik &ldquo;Tambah Gerakan&rdquo; untuk menyusun jadwal.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex gap-2 border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl bg-black/5 py-2.5 text-sm font-semibold dark:bg-white/10"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex-1 rounded-2xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-white shadow-lg"
          >
            Simpan Jadwal
          </button>
        </div>
      </form>

      <ExercisePickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        alreadySelectedIds={exercises.map((e) => e.exerciseId)}
        onSelect={(ex) =>
          setExercises((prev) => [
            ...prev,
            {
              id: generateId('re'),
              exerciseId: ex.id,
              targetSets: 3,
              targetReps: '8-12',
              defaultWeightKg: 20,
              restSeconds: data.settings.defaultRestSeconds,
            },
          ])
        }
      />
    </div>
  );
}
