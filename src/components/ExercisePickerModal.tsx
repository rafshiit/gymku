'use client';

import React, { useMemo, useState } from 'react';
import { Check, Info, MagnifyingGlass, Plus } from '@phosphor-icons/react';
import { Exercise, MuscleGroup } from '@/lib/types';
import { EQUIPMENT_LABELS, MUSCLE_LABELS } from '@/lib/utils';
import { ExerciseIllustration } from './ExerciseIllustration';
import { useGym } from './GymContext';
import { Sheet } from './kit';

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
    <Sheet title={title} onClose={onClose}>
      {/* Pencarian */}
      <div className="relative shrink-0">
        <MagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="text"
          placeholder="Cari nama latihan atau otot..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="glass-input w-full rounded-2xl py-2.5 pl-10 pr-4 text-body"
        />
      </div>

      {/* Muscle Chips */}
      <div className="flex shrink-0 gap-2 overflow-x-auto [scrollbar-width:none] pb-1">
        {MUSCLE_FILTERS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMuscle(m)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sub font-semibold transition ${
              muscle === m
                ? 'bg-[var(--btn)] text-white'
                : 'bg-black/5 text-[var(--text-secondary)] hover:bg-black/10 dark:bg-white/10'
            }`}
          >
            {m === 'all' ? 'Semua' : MUSCLE_LABELS[m]}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="min-h-0 flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto">
        {filtered.map((ex) => {
          const exists = alreadySelectedIds.includes(ex.id);
          return (
            <div
              key={ex.id}
              className="flex items-center gap-3 py-2"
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
                className="min-h-11 min-w-0 flex-1 text-left"
              >
                <div className="text-body">{ex.name}</div>
                <div className="text-sub text-[var(--text-muted)]">
                  {MUSCLE_LABELS[ex.muscle]}, {EQUIPMENT_LABELS[ex.equipment]}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setInspectExercise(ex)}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10"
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
                className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                  exists
                    ? 'text-[var(--good)]'
                    : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                }`}
                aria-label="Tambahkan latihan"
              >
                {exists ? <Check size={20} /> : <Plus size={20} />}
              </button>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-body text-[var(--text-muted)]">
            Tidak ada latihan yang cocok dengan pencarian.
          </p>
        )}
      </div>
    </Sheet>
  );
}
