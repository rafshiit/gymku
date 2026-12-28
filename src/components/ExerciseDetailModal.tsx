'use client';

import React, { useState } from 'react';
import { Award, CheckCircle2, Info, Plus, Trash2, X } from 'lucide-react';
import { Exercise } from '@/lib/types';
import {
  computeExerciseBests,
  EQUIPMENT_LABELS,
  formatDateShort,
  formatWeight,
  MUSCLE_COLORS,
  MUSCLE_LABELS,
} from '@/lib/utils';
import { ExerciseIllustration } from './ExerciseIllustration';
import { MuscleMap } from './MuscleMap';
import { useGym } from './GymContext';

interface ExerciseDetailModalProps {
  exercise: Exercise | null;
  onClose: () => void;
}

export function ExerciseDetailModal({ exercise, onClose }: ExerciseDetailModalProps) {
  const { data, addExerciseToDraft, setActiveTab, deleteCustomExercise } = useGym();
  const [view, setView] = useState<'illustration' | 'muscle'>('illustration');

  if (!exercise) return null;

  const best = computeExerciseBests(data.workouts, exercise.id);
  const accent = MUSCLE_COLORS[exercise.muscle];

  const handleAdd = () => {
    addExerciseToDraft(exercise.id);
    onClose();
    setActiveTab('workout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass-strong safe-modal-sheet animate-float-in relative w-full max-w-xl overflow-y-auto rounded-t-[28px] p-5 sm:rounded-[28px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                style={{ backgroundColor: accent }}
              >
                {MUSCLE_LABELS[exercise.muscle]}
              </span>
              <span className="rounded-full bg-black/5 px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] dark:bg-white/10">
                {EQUIPMENT_LABELS[exercise.equipment]}
              </span>
              <span className="rounded-full bg-black/5 px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] dark:bg-white/10">
                {exercise.difficulty}
              </span>
              {exercise.isCustom && (
                <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                  Custom
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold tracking-tight">{exercise.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-[var(--text-secondary)] hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Toggle Illustration vs Muscle Map */}
        <div className="mb-3 grid grid-cols-2 gap-1 rounded-full bg-black/5 p-1 dark:bg-white/10">
          <button
            type="button"
            onClick={() => setView('illustration')}
            className={`rounded-full py-1.5 text-xs font-semibold transition ${
              view === 'illustration'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-white/20 dark:text-white'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Ilustrasi Gerakan
          </button>
          <button
            type="button"
            onClick={() => setView('muscle')}
            className={`rounded-full py-1.5 text-xs font-semibold transition ${
              view === 'muscle'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-white/20 dark:text-white'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Peta Target Otot
          </button>
        </div>

        {view === 'illustration' ? (
          <ExerciseIllustration pattern={exercise.pattern} muscle={exercise.muscle} />
        ) : (
          <div className="rounded-2xl border border-white/20 bg-[var(--surface-subtle)] p-4 dark:border-white/10">
            <MuscleMap primary={exercise.muscle} secondary={exercise.secondaryMuscles} />
          </div>
        )}

        {/* Personal Record strip */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              <Award className="h-3 w-3 text-amber-500" /> Beban Maks
            </div>
            <div className="mt-1 text-base font-bold">
              {best.maxWeightKg > 0 ? formatWeight(best.maxWeightKg, data.settings.unit) : '—'}
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Est. 1RM
            </div>
            <div className="mt-1 text-base font-bold">
              {best.maxE1RMKg > 0 ? formatWeight(best.maxE1RMKg, data.settings.unit) : '—'}
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Terakhir
            </div>
            <div className="mt-1 text-sm font-bold">
              {best.lastDate ? formatDateShort(best.lastDate) : 'Belum'}
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-5">
          <h3 className="mb-2.5 text-sm font-semibold">Langkah Gerakan</h3>
          <ol className="space-y-2">
            {exercise.instructions.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-subtle)] p-2.5 text-sm text-[var(--text-secondary)]"
              >
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: accent }}
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {exercise.tips && (
          <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>
              <strong>Tips:</strong> {exercise.tips}
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex items-center gap-2.5">
          {data.activeDraft ? (
            <button
              type="button"
              onClick={handleAdd}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" /> Tambah ke Sesi Aktif
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
            >
              <CheckCircle2 className="h-4 w-4" /> Mengerti
            </button>
          )}
          {exercise.isCustom && (
            <button
              type="button"
              onClick={() => {
                deleteCustomExercise(exercise.id);
                onClose();
              }}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 transition hover:bg-rose-500/25"
              aria-label="Hapus latihan custom"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
