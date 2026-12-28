'use client';

import React, { useMemo, useState } from 'react';
import { Award, Plus, Search, X } from 'lucide-react';
import { useGym } from './GymContext';
import { Equipment, MovementPattern, MuscleGroup } from '@/lib/types';
import {
  computeExerciseBests,
  EQUIPMENT_LABELS,
  formatWeight,
  MUSCLE_COLORS,
  MUSCLE_LABELS,
} from '@/lib/utils';
import { PATTERN_OPTIONS } from '@/lib/exercises';
import { ExerciseIllustration } from './ExerciseIllustration';
import { MuscleMap } from './MuscleMap';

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

  return (
    <div className="animate-float-in space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Katalog Latihan</h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {allExercises.length} gerakan dengan ilustrasi & peta otot interaktif.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCustomModal(true)}
          className="flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" /> Tambah Custom
        </button>
      </div>

      {/* Search & Filters */}
      <div className="glass-card rounded-[24px] p-3.5 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Cari latihan (mis. Bench Press, Squat, Dada)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="glass-input w-full rounded-2xl py-2.5 pl-10 pr-4 text-sm"
            />
          </div>
          <select
            value={equipment}
            onChange={(e) => setEquipment(e.target.value as Equipment | 'all')}
            className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium"
          >
            {EQUIPMENTS.map((eq) => (
              <option key={eq} value={eq} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                {eq === 'all' ? 'Semua Alat' : EQUIPMENT_LABELS[eq]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {MUSCLES.map((m) => (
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
              {m === 'all' ? 'Semua Otot' : MUSCLE_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Cards Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((ex) => {
          const best = computeExerciseBests(data.workouts, ex.id);
          const accent = MUSCLE_COLORS[ex.muscle];
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => setInspectExercise(ex)}
              className="glass-card group flex items-center gap-3.5 rounded-[24px] p-3 text-left transition hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99]"
            >
              <div className="h-20 w-20 shrink-0 transition group-hover:scale-105">
                <ExerciseIllustration pattern={ex.pattern} muscle={ex.muscle} compact />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-1">
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {MUSCLE_LABELS[ex.muscle]}
                  </span>
                  {ex.isCustom && (
                    <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-500 dark:text-indigo-300">
                      Custom
                    </span>
                  )}
                </div>
                <div className="truncate text-sm font-bold">{ex.name}</div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {EQUIPMENT_LABELS[ex.equipment]} • {ex.difficulty}
                </div>
                {best.maxWeightKg > 0 && (
                  <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    <Award className="h-3 w-3" /> PR {formatWeight(best.maxWeightKg, data.settings.unit)}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card rounded-[26px] p-10 text-center">
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            Latihan tidak ditemukan.
          </p>
          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Buat Latihan Custom
          </button>
        </div>
      )}

      {showCustomModal && (
        <CustomExerciseModal
          onClose={() => setShowCustomModal(false)}
          onCreate={(payload) => {
            addCustomExercise(payload);
            setShowCustomModal(false);
          }}
        />
      )}
    </div>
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong safe-modal-sheet animate-float-in flex w-full max-w-lg flex-col rounded-t-[28px] p-5 sm:rounded-[28px]"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Tambah Latihan Custom</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/10"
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
            <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Nama Latihan *
            </span>
            <input
              type="text"
              required
              placeholder="Mis. Bulgarian Split Squat"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm font-medium"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Otot Utama
              </span>
              <select
                value={muscle}
                onChange={(e) => setMuscle(e.target.value as MuscleGroup)}
                className="glass-input w-full rounded-xl px-3 py-2 text-sm"
              >
                {Object.entries(MUSCLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Peralatan
              </span>
              <select
                value={equipment}
                onChange={(e) => setEquipment(e.target.value as Equipment)}
                className="glass-input w-full rounded-xl px-3 py-2 text-sm"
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
              <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Ilustrasi Gerakan
              </span>
              <select
                value={pattern}
                onChange={(e) => setPattern(e.target.value as MovementPattern)}
                className="glass-input w-full rounded-xl px-3 py-2 text-sm"
              >
                {PATTERN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Tingkat
              </span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'Pemula' | 'Menengah' | 'Lanjut')}
                className="glass-input w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="Pemula" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Pemula</option>
                <option value="Menengah" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Menengah</option>
                <option value="Lanjut" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Lanjut</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Instruksi / Catatan Form (opsional, 1 baris = 1 langkah)
            </span>
            <textarea
              rows={3}
              placeholder="Contoh:&#10;Posisikan kaki belakang di atas bench&#10;Turunkan lutut perlahan..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2 text-sm"
            />
          </label>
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
            Simpan Latihan
          </button>
        </div>
      </form>
    </div>
  );
}
