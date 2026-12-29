'use client';

import React, { useMemo, useState } from 'react';
import { MagnifyingGlass, Plus, X } from '@phosphor-icons/react';
import { useGym } from './GymContext';
import { Equipment, MovementPattern, MuscleGroup } from '@/lib/types';
import {
  computeExerciseBests,
  EQUIPMENT_LABELS,
  formatWeight,
  MUSCLE_LABELS,
} from '@/lib/utils';
import { PATTERN_OPTIONS } from '@/lib/exercises';
import { ExerciseIllustration } from './ExerciseIllustration';
import { MuscleMap } from './MuscleMap';
import { Chips, Header, Hero, List, PrimaryButton, Row, Screen, Unit } from './kit';

const MUSCLES: (MuscleGroup | 'all')[] = [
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

const EQUIPMENTS: (Equipment | 'all')[] = [
  'all',
  'barbell',
  'dumbbell',
  'cable',
  'machine',
  'bodyweight',
  'kettlebell',
];

export function CatalogView() {
  const { allExercises, data, setInspectExercise, addCustomExercise } = useGym();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all');
  const [equipment, setEquipment] = useState<Equipment | 'all'>('all');
  const [showCustomModal, setShowCustomModal] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExercises.filter((ex) => {
      if (muscle !== 'all' && ex.muscle !== muscle) return false;
      if (equipment !== 'all' && ex.equipment !== equipment) return false;
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !MUSCLE_LABELS[ex.muscle].toLowerCase().includes(q) &&
        !EQUIPMENT_LABELS[ex.equipment].toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allExercises, query, muscle, equipment]);

  const hasFilter = query.trim() !== '' || muscle !== 'all' || equipment !== 'all';

  return (
    <>
      <Screen
        sky="langit"
        zone={
          <>
            <Header title="Katalog gerakan" sub="Ketuk gerakan untuk ilustrasi dan peta ototnya" />
            <Hero
              value={
                <>
                  {filtered.length} <Unit>gerakan</Unit>
                </>
              }
              text={hasFilter ? `cocok, dari ${allExercises.length} gerakan di katalog.` : 'siap dipakai di jadwalmu.'}
            />
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <MagnifyingGlass
                  size={20}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                />
                <input
                  type="search"
                  aria-label="Cari gerakan"
                  placeholder="Cari gerakan"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="glass-input w-full rounded-2xl bg-[var(--surface-hero)] pl-11 pr-3 text-body"
                />
              </div>
              <select
                aria-label="Filter alat"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value as Equipment | 'all')}
                className="glass-input w-36 rounded-2xl bg-[var(--surface-hero)] px-3 text-body"
              >
                {EQUIPMENTS.map((eq) => (
                  <option key={eq} value={eq} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                    {eq === 'all' ? 'Semua alat' : EQUIPMENT_LABELS[eq]}
                  </option>
                ))}
              </select>
            </div>
            <Chips
              label="Filter otot"
              items={MUSCLES.map((m) => ({ id: m, label: m === 'all' ? 'Semua otot' : MUSCLE_LABELS[m] }))}
              value={muscle}
              onChange={setMuscle}
            />
          </>
        }
        action={
          <PrimaryButton icon={Plus} onClick={() => setShowCustomModal(true)}>
            Tambah gerakan sendiri
          </PrimaryButton>
        }
      >
        <List title={muscle === 'all' ? 'Semua gerakan' : MUSCLE_LABELS[muscle]} sub="PR">
          {filtered.map((ex) => {
            const best = computeExerciseBests(data.workouts, ex.id);
            return (
              <Row
                key={ex.id}
                lead={
                  <span className="h-14 w-14 shrink-0">
                    <ExerciseIllustration pattern={ex.pattern} muscle={ex.muscle} compact />
                  </span>
                }
                label={ex.name}
                below={`${MUSCLE_LABELS[ex.muscle]}, ${EQUIPMENT_LABELS[ex.equipment]}, ${ex.difficulty}${ex.isCustom ? ', buatanmu' : ''}`}
                value={best.maxWeightKg > 0 ? formatWeight(best.maxWeightKg, data.settings.unit) : undefined}
                onClick={() => setInspectExercise(ex)}
              />
            );
          })}
          {filtered.length === 0 && (
            <p className="py-2 text-body text-[var(--text-secondary)]">
              Tidak ada yang cocok. Ubah filter atau tambah gerakan sendiri.
            </p>
          )}
        </List>
      </Screen>

      {showCustomModal && (
        <CustomExerciseModal
          onClose={() => setShowCustomModal(false)}
          onCreate={(payload) => {
            addCustomExercise(payload);
            setShowCustomModal(false);
          }}
        />
      )}
    </>
  );
}

interface CustomExerciseModalProps {
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    muscle: MuscleGroup;
    secondaryMuscles: MuscleGroup[];
    equipment: Equipment;
    difficulty: 'Pemula' | 'Menengah' | 'Lanjut';
    pattern: MovementPattern;
    instructions: string[];
    tips: string;
  }) => void;
}

function CustomExerciseModal({ onClose, onCreate }: CustomExerciseModalProps) {
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup>('chest');
  const [equipment, setEquipment] = useState<Equipment>('dumbbell');
  const [difficulty, setDifficulty] = useState<'Pemula' | 'Menengah' | 'Lanjut'>('Pemula');
  const [pattern, setPattern] = useState<MovementPattern>('bench-press');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({
      name: name.trim(),
      muscle,
      secondaryMuscles: [],
      equipment,
      difficulty,
      pattern,
      instructions: notes.trim()
        ? notes.split('\n').map((l) => l.trim()).filter(Boolean)
        : ['Lakukan gerakan secara perlahan dan terkontrol dengan postur yang baik.'],
      tips: 'Latihan custom pribadi — sesuaikan beban dan repetisi dengan kemampuanmu.',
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
          <h2 className="font-judul text-title font-semibold">Tambah Latihan Custom</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-2.5">
            <ExerciseIllustration pattern={pattern} muscle={muscle} compact />
            <div className="flex items-center justify-center rounded-2xl bg-[var(--surface-subtle)] p-2">
              <MuscleMap primary={muscle} compact />
            </div>
          </div>

          <label className="block">
            <span className="mb-1 block text-sub text-[var(--text-secondary)]">
              Nama Latihan *
            </span>
            <input
              type="text"
              required
              placeholder="Mis. Bulgarian Split Squat"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-body "
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="mb-1 block text-sub text-[var(--text-secondary)]">
                Otot Utama
              </span>
              <select
                value={muscle}
                onChange={(e) => setMuscle(e.target.value as MuscleGroup)}
                className="glass-input w-full rounded-xl px-3 py-2 text-body"
              >
                {Object.entries(MUSCLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sub text-[var(--text-secondary)]">
                Peralatan
              </span>
              <select
                value={equipment}
                onChange={(e) => setEquipment(e.target.value as Equipment)}
                className="glass-input w-full rounded-xl px-3 py-2 text-body"
              >
                {Object.entries(EQUIPMENT_LABELS).map(([k, v]) => (
                  <option key={k} value={k} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="mb-1 block text-sub text-[var(--text-secondary)]">
                Ilustrasi Gerakan
              </span>
              <select
                value={pattern}
                onChange={(e) => setPattern(e.target.value as MovementPattern)}
                className="glass-input w-full rounded-xl px-3 py-2 text-body"
              >
                {PATTERN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sub text-[var(--text-secondary)]">
                Tingkat
              </span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'Pemula' | 'Menengah' | 'Lanjut')}
                className="glass-input w-full rounded-xl px-3 py-2 text-body"
              >
                <option value="Pemula" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Pemula</option>
                <option value="Menengah" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Menengah</option>
                <option value="Lanjut" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Lanjut</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-sub text-[var(--text-secondary)]">
              Instruksi / Catatan Form (opsional, 1 baris = 1 langkah)
            </span>
            <textarea
              rows={3}
              placeholder="Contoh:&#10;Posisikan kaki belakang di atas bench&#10;Turunkan lutut perlahan..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2 text-body"
            />
          </label>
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
            Simpan Latihan
          </button>
        </div>
      </form>
    </div>
  );
}
