'use client';

import React, { useMemo, useState } from 'react';
import { Check, Info, Search, X } from 'lucide-react';
import { Exercise, MuscleGroup } from '@/lib/types';
import { EQUIPMENT_LABELS, MUSCLE_LABELS } from '@/lib/utils';
import { ExerciseIllustration } from './ExerciseIllustration';
import { useGym } from './GymContext';

interface ExercisePickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (exercise: Exercise) => void;
  alreadySelectedIds?: string[];
  title?: string;
}

const MUSCLE_FILTERS: (MuscleGroup | 'all')[] = [
  'all',
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'core',
];

export function ExercisePickerModal({
  open,
  onClose,
  onSelect,
  alreadySelectedIds = [],
  title = 'Pilih Latihan',
}: ExercisePickerModalProps) {
  const { allExercises, setInspectExercise } = useGym();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExercises.filter((ex) => {
      if (muscle !== 'all' && ex.muscle !== muscle) return false;
      if (q && !ex.name.toLowerCase().includes(q) && !MUSCLE_LABELS[ex.muscle].toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allExercises, query, muscle]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass-strong safe-modal-sheet animate-float-in flex w-full max-w-lg flex-col rounded-t-[28px] p-4 sm:rounded-[28px] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/10"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Cari nama latihan atau otot..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="glass-input w-full rounded-2xl py-2.5 pl-10 pr-4 text-sm"
          />
        </div>

        {/* Muscle Chips */}
        <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
          {MUSCLE_FILTERS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMuscle(m)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                muscle === m
                  ? 'bg-[var(--accent)] text-white shadow-sm'
                  : 'bg-black/5 text-[var(--text-secondary)] hover:bg-black/10 dark:bg-white/10'
              }`}
            >
              {m === 'all' ? 'Semua' : MUSCLE_LABELS[m]}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {filtered.map((ex) => {
            const exists = alreadySelectedIds.includes(ex.id);
            return (
              <div
                key={ex.id}
                className="flex items-center gap-3 rounded-2xl border border-transparent bg-[var(--surface-subtle)] p-2 transition hover:border-[var(--accent)]/40"
              >
                <button
                  type="button"
                  onClick={() => setInspectExercise(ex)}
                  className="h-12 w-12 shrink-0"
                  title="Lihat ilustrasi"
                >
                  <ExerciseIllustration pattern={ex.pattern} muscle={ex.muscle} compact />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(ex);
                    onClose();
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="truncate text-sm font-semibold">{ex.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {MUSCLE_LABELS[ex.muscle]} • {EQUIPMENT_LABELS[ex.equipment]}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectExercise(ex)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Info gerakan"
                >
                  <Info className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(ex);
                    onClose();
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                    exists
                      ? 'bg-emerald-500/20 text-emerald-500'
                      : 'bg-[var(--accent)] text-white hover:brightness-110'
                  }`}
                  aria-label="Tambahkan latihan"
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">
              Tidak ada latihan yang cocok dengan pencarian.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
