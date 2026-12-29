import { Equipment, MuscleGroup, Routine, SetType, WeightUnit, WorkoutSession } from './types';

export const KG_TO_LBS = 2.2046226218;

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function kgToDisplay(weightKg: number, unit: WeightUnit): number {
  if (!Number.isFinite(weightKg)) return 0;
  if (unit === 'lbs') {
    return Math.round(weightKg * KG_TO_LBS * 2) / 2;
  }
  return Math.round(weightKg * 100) / 100;
}

export function displayToKg(value: number, unit: WeightUnit): number {
  if (!Number.isFinite(value)) return 0;
  if (unit === 'lbs') {
    return Math.round((value / KG_TO_LBS) * 100) / 100;
  }
  return Math.round(value * 100) / 100;
}

export function formatWeight(weightKg: number, unit: WeightUnit, withUnit = true): string {
  const val = kgToDisplay(weightKg, unit);
  const formatted = val.toLocaleString('id-ID', { maximumFractionDigits: 1 });
  return withUnit ? `${formatted} ${unit}` : formatted;
}

export function formatVolume(volumeKg: number, unit: WeightUnit): string {
  const val = unit === 'lbs' ? volumeKg * KG_TO_LBS : volumeKg;
  if (val >= 1000) {
    return `${(val / 1000).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} t`;
  }
  return `${Math.round(val).toLocaleString('id-ID')} ${unit}`;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}j ${mins.toString().padStart(2, '0')}m`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function estimate1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  // Epley formula
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function estimate1RMBrzycki(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  if (reps >= 37) return estimate1RM(weightKg, reps);
  return Math.round((weightKg * (36 / (37 - reps))) * 10) / 10;
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

export function formatDateFull(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/* "Push Day (Dada, Bahu, Triceps)" jadi "Push Day" */
export function shortName(name: string): string {
  return name.split('(')[0].trim() || name;
}

export function daysSince(iso: string): number {
  const then = new Date(iso);
  const now = new Date();
  then.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((now.getTime() - then.getTime()) / 86_400_000));
}

export function formatDaysAgo(days: number): string {
  return days === 0 ? 'hari ini' : days === 1 ? 'kemarin' : `${days} hari lalu`;
}

export function byNewest(workouts: WorkoutSession[]): WorkoutSession[] {
  return [...workouts].sort(
    (a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime()
  );
}

/* Jadwal beserta jarak hari sejak terakhir dikerjakan. Yang paling lama di urutan pertama,
   yang belum pernah dikerjakan di urutan terakhir. */
export function rankRoutines(
  routines: Routine[],
  workouts: WorkoutSession[]
): { routine: Routine; days: number | null }[] {
  const sorted = byNewest(workouts);
  return routines
    .map((routine) => {
      const last = sorted.find((w) => w.routineId === routine.id);
      return { routine, days: last ? daysSince(last.finishedAt) : null };
    })
    .sort((a, b) => (b.days ?? -1) - (a.days ?? -1));
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = (now.getMonth() + 1).toString().padStart(2, '0');
  const d = now.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Dada',
  back: 'Punggung',
  shoulders: 'Bahu',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quads: 'Paha Depan',
  hamstrings: 'Hamstring',
  glutes: 'Glutes',
  calves: 'Betis',
  core: 'Perut / Core',
};

export const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  chest: '#3b82f6',
  back: '#0ea5e9',
  shoulders: '#8b5cf6',
  biceps: '#ec4899',
  triceps: '#f59e0b',
  quads: '#10b981',
  hamstrings: '#14b8a6',
  glutes: '#f97316',
  calves: '#06b6d4',
  core: '#6366f1',
};

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  cable: 'Cable',
  machine: 'Mesin',
  bodyweight: 'Bodyweight',
  kettlebell: 'Kettlebell',
};

export const SET_TYPE_META: Record<
  SetType,
  { label: string; short: string; colorClass: string }
> = {
  N: {
    label: 'Normal',
    short: 'N',
    colorClass: 'bg-white/10 text-current',
  },
  W: {
    label: 'Pemanasan',
    short: 'W',
    colorClass: 'bg-amber-500/20 text-amber-500 dark:text-amber-400',
  },
  D: {
    label: 'Drop Set',
    short: 'D',
    colorClass: 'bg-sky-500/20 text-sky-600 dark:text-sky-400',
  },
  F: {
    label: 'Failure',
    short: 'F',
    colorClass: 'bg-rose-500/20 text-rose-600 dark:text-rose-400',
  },
};

export interface ExerciseBest {
  maxWeightKg: number;
  maxE1RMKg: number;
  maxVolumeSetKg: number;
  lastSets: { weightKg: number; reps: number; type: SetType }[];
  lastDate?: string;
}

export function computeExerciseBests(
  workouts: WorkoutSession[],
  exerciseId: string
): ExerciseBest {
  let maxWeightKg = 0;
  let maxE1RMKg = 0;
  let maxVolumeSetKg = 0;
  let lastSets: { weightKg: number; reps: number; type: SetType }[] = [];
  let lastDate: string | undefined;

  const sorted = [...workouts].sort(
    (a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime()
  );

  for (const w of sorted) {
    const log = w.exercises.find((e) => e.exerciseId === exerciseId);
    if (!log) continue;
    const completed = log.sets.filter((s) => s.completed);
    if (completed.length === 0) continue;

    if (!lastDate) {
      lastDate = w.finishedAt;
      lastSets = completed.map((s) => ({
        weightKg: s.weightKg,
        reps: s.reps,
        type: s.type,
      }));
    }

    for (const s of completed) {
      if (s.type === 'W') continue;
      if (s.weightKg > maxWeightKg) maxWeightKg = s.weightKg;
      const e1 = estimate1RM(s.weightKg, s.reps);
      if (e1 > maxE1RMKg) maxE1RMKg = e1;
      const vol = s.weightKg * s.reps;
      if (vol > maxVolumeSetKg) maxVolumeSetKg = vol;
    }
  }

  return { maxWeightKg, maxE1RMKg, maxVolumeSetKg, lastSets, lastDate };
}

export function computeStreak(workouts: WorkoutSession[]): number {
  if (workouts.length === 0) return 0;
  const days = new Set(
    workouts.map((w) => {
      const d = new Date(w.finishedAt);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );
  // Count consecutive weeks with >= 1 workout, or days? Let's count consecutive days with rest-day grace? Better: weekly streak (minggu berturut-turut) + recent 7-day count.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streak = 0;
  const cursor = new Date(today);
  // Check if worked out today or yesterday for active day streak
  const todayKey = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
  if (!days.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (days.has(`${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`)) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeWeeklyCount(workouts: WorkoutSession[]): number {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1; // Monday start
  startOfWeek.setDate(now.getDate() - diff);
  startOfWeek.setHours(0, 0, 0, 0);
  return workouts.filter((w) => new Date(w.finishedAt) >= startOfWeek).length;
}

export function playTimerBeep() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [880, 1174.66, 1318.51];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.38);
    });
  } catch {
    // ignore audio errors
  }
}

export function triggerHaptic(pattern: number | number[] = [80, 40, 80]) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore
    }
  }
}

export function sendRestNotification(exerciseName?: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification('Waktu Istirahat Selesai! 💪', {
        body: exerciseName
          ? `Lanjut set berikutnya untuk ${exerciseName}.`
          : 'Saatnya lanjut ke set berikutnya!',
        icon: '/icons/icon-192.png',
      });
    } catch {
      // ignore
    }
  }
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
