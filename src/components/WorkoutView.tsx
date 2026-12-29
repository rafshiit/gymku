'use client';

import React, { useState } from 'react';
import { Calculator, Plus, Trash, X } from '@phosphor-icons/react';
import { useGym } from './GymContext';
import {
  displayToKg,
  formatDaysAgo,
  formatVolume,
  generateId,
  kgToDisplay,
  rankRoutines,
  shortName,
} from '@/lib/utils';
import { ActiveWorkout } from './ActiveWorkout';
import { ExercisePickerModal } from './ExercisePickerModal';
import { Header, Hero, List, PrimaryButton, Row, Screen, SecondaryButton, Unit } from './kit';
import { Routine, RoutineExercise } from '@/lib/types';

const ROUTINE_COLORS = ['#3b82f6', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];

export function WorkoutView() {
  const {
    data,
    getExerciseById,
    startEmptyWorkout,
    startRoutineWorkout,
    lastFinishedSession,
    clearLastFinishedSession,
    saveRoutine,
    deleteRoutine,
    duplicateRoutine,
    openPlateCalcWithWeight,
  } = useGym();

  const unit = data.settings.unit;
  const [openRoutineId, setOpenRoutineId] = useState<string | null>(null);
  const [routineEditorOpen, setRoutineEditorOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);

  if (data.activeDraft) return <ActiveWorkout key={data.activeDraft.id} draft={data.activeDraft} />;

  if (lastFinishedSession) {
    const s = lastFinishedSession;
    return (
      <Screen
        sky="ungu"
        zone={
          <>
            <Header title="Sesi selesai" sub={shortName(s.name)} />
            <Hero
              value={
                <>
                  {s.totalSets} <Unit>set</Unit>
                </>
              }
              text={
                <>
                  dalam {Math.max(1, Math.round(s.durationSeconds / 60))} menit, total volume {formatVolume(s.totalVolumeKg, unit)}.{' '}
                  {s.prCount > 0 && <b>{s.prCount} PR baru.</b>}
                </>
              }
            />
          </>
        }
        action={<PrimaryButton onClick={clearLastFinishedSession}>Selesai</PrimaryButton>}
      >
        <List title="Yang kamu kerjakan">
          {s.exercises.map((e) => (
            <Row
              key={e.id}
              label={getExerciseById(e.exerciseId)?.name ?? e.exerciseId}
              tag={e.sets.some((x) => x.isPR) ? 'PR' : undefined}
              value={`${e.sets.length} set`}
            />
          ))}
        </List>
      </Screen>
    );
  }

  const ranked = rankRoutines(data.routines, data.workouts);
  const openEditor = (routine: Routine | null) => {
    setEditingRoutine(routine);
    setRoutineEditorOpen(true);
  };

  return (
    <>
      <Screen
        sky="ungu"
        zone={
          <>
            <Header
              title="Mulai latihan"
              sub="Pilih jadwal atau mulai sesi bebas"
              action={{
                label: 'Kalkulator plate',
                icon: Calculator,
                onClick: () => openPlateCalcWithWeight(60),
              }}
            />
            <Hero
              value={
                <>
                  {data.routines.length} <Unit>jadwal</Unit>
                </>
              }
              text={
                ranked[0]?.days != null ? (
                  <>
                    siap dipakai. <b>{shortName(ranked[0].routine.name)}</b> paling lama belum diulang.
                  </>
                ) : data.routines.length > 0 ? (
                  'siap dipakai.'
                ) : (
                  'Buat jadwal pertamamu, misalnya Push, Pull, atau Legs.'
                )
              }
            />
          </>
        }
        action={
          <PrimaryButton icon={Plus} onClick={startEmptyWorkout}>
            Mulai latihan bebas
          </PrimaryButton>
        }
      >
        <List title="Jadwal" action={{ label: 'Buat jadwal', onClick: () => openEditor(null) }}>
          {ranked.map(({ routine: rt, days }) => {
            const open = openRoutineId === rt.id;
            return (
              <div key={rt.id}>
                <Row
                  lead={<span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: rt.color }} />}
                  label={shortName(rt.name)}
                  below={`${rt.exercises.length} gerakan, ±${rt.estimatedMinutes} menit`}
                  value={days === null ? 'belum pernah' : formatDaysAgo(days)}
                  status="nanti"
                  expanded={open}
                  onClick={() => setOpenRoutineId(open ? null : rt.id)}
                />
                {open && (
                  <div className="pb-3">
                    {rt.description && (
                      <p className="mb-1 text-sub text-[var(--text-secondary)]">{rt.description}</p>
                    )}
                    {rt.exercises.map((re) => (
                      <div key={re.id} className="flex justify-between gap-3 py-1 text-sub">
                        <span>{getExerciseById(re.exerciseId)?.name ?? re.exerciseId}</span>
                        <span className="shrink-0 text-[var(--text-secondary)] tabular-nums">
                          {re.targetSets} × {re.targetReps.replace('-', '–')}
                        </span>
                      </div>
                    ))}
                    <SecondaryButton
                      className="mt-2 w-full bg-[var(--accent-soft)] text-[var(--accent)]"
                      onClick={() => startRoutineWorkout(rt.id)}
                    >
                      Mulai {shortName(rt.name)}
                    </SecondaryButton>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <SecondaryButton onClick={() => openEditor(rt)}>Edit</SecondaryButton>
                      <SecondaryButton onClick={() => duplicateRoutine(rt.id)}>Duplikat</SecondaryButton>
                      <SecondaryButton
                        tone="danger"
                        onClick={() => {
                          if (window.confirm(`Hapus jadwal "${rt.name}"?`)) deleteRoutine(rt.id);
                        }}
                      >
                        Hapus
                      </SecondaryButton>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {data.routines.length === 0 && (
            <p className="py-2 text-body text-[var(--text-secondary)]">Belum ada jadwal.</p>
          )}
        </List>
      </Screen>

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
    </>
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong safe-modal-sheet animate-float-in flex w-full max-w-lg flex-col rounded-t-[28px] p-5 sm:rounded-[28px]"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-judul text-title font-semibold">
            {initial ? 'Edit Jadwal Latihan' : 'Buat Jadwal Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          <div>
            <label className="mb-1 block text-sub text-[var(--text-secondary)]">
              Nama Jadwal *
            </label>
            <input
              type="text"
              required
              placeholder="Mis. Push Day, Full Body A"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-body "
            />
          </div>

          <div>
            <label className="mb-1 block text-sub text-[var(--text-secondary)]">
              Deskripsi Singkat
            </label>
            <input
              type="text"
              placeholder="Fokus otot atau catatan jadwal..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2 text-body"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="mb-1 block text-sub text-[var(--text-secondary)]">Warna</span>
              <div className="-ml-2 flex items-center">
                {ROUTINE_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-label={`Warna ${c}`}
                    aria-pressed={color === c}
                    className="flex h-11 w-11 items-center justify-center"
                  >
                    <span
                      className={`h-6 w-6 rounded-full ${
                        color === c ? 'ring-2 ring-offset-2 ring-[var(--text-primary)]' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  </button>
                ))}
              </div>
            </div>
            <label className="w-28">
              <span className="mb-1 block text-sub text-[var(--text-secondary)]">
                Menit
              </span>
              <input
                type="number"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="glass-input w-full rounded-xl px-3 py-1.5 text-body font-semibold"
              />
            </label>
          </div>

          <div className="pt-2">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sub font-semibold text-[var(--text-muted)]">
                Gerakan ({exercises.length})
              </span>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] min-h-11 px-4 text-sub font-semibold text-[var(--accent)]"
              >
                <Plus size={20} /> Tambah gerakan
              </button>
            </div>

            <div className="space-y-2">
              {exercises.map((re) => {
                const ex = getExerciseById(re.exerciseId);
                return (
                  <div key={re.id} className="rounded-2xl bg-[var(--surface-subtle)] p-2.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="truncate text-body font-semibold">
                        {ex?.name ?? re.exerciseId}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExercises((prev) => prev.filter((item) => item.id !== re.id))
                        }
                        aria-label={`Hapus ${ex?.name ?? re.exerciseId}`}
                        className="-my-1 -mr-1 flex h-11 w-11 shrink-0 items-center justify-center text-[var(--text-muted)] hover:text-[var(--danger)]"
                      >
                        <Trash size={20} />
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 text-sub">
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
                          className="glass-input mt-0.5 w-full rounded-lg px-2 py-1 text-center tabular-nums"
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
                          className="glass-input mt-0.5 w-full rounded-lg px-2 py-1 text-center tabular-nums"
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
                          className="glass-input mt-0.5 w-full rounded-lg px-2 py-1 text-center tabular-nums"
                        />
                      </label>
                      <label>
                        <span className="text-[var(--text-muted)]">Istirahat</span>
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
                          className="glass-input mt-0.5 w-full rounded-lg px-2 py-1 text-center tabular-nums"
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
              {exercises.length === 0 && (
                <p className="py-4 text-center text-sub text-[var(--text-muted)]">
                  Ketuk &ldquo;Tambah gerakan&rdquo; untuk menyusun jadwal.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex gap-2 border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-12 rounded-[18px] bg-[var(--surface-subtle)] text-body font-semibold"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex-1 min-h-12 rounded-[18px] bg-[var(--btn)] text-body font-semibold text-white"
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
