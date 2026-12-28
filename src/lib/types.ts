export type WeightUnit = 'kg' | 'lbs';
export type ThemeMode = 'system' | 'dark' | 'light';
export type EffortMode = 'rpe' | 'rir';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core';

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'cable'
  | 'machine'
  | 'bodyweight'
  | 'kettlebell';

export type MovementPattern =
  | 'bench-press'
  | 'incline-press'
  | 'push-up'
  | 'chest-fly'
  | 'dip'
  | 'pull-up'
  | 'lat-pulldown'
  | 'barbell-row'
  | 'seated-row'
  | 'deadlift'
  | 'overhead-press'
  | 'lateral-raise'
  | 'face-pull'
  | 'bicep-curl'
  | 'hammer-curl'
  | 'tricep-pushdown'
  | 'tricep-extension'
  | 'squat'
  | 'leg-press'
  | 'lunge'
  | 'leg-extension'
  | 'romanian-deadlift'
  | 'leg-curl'
  | 'hip-thrust'
  | 'calf-raise'
  | 'plank'
  | 'crunch'
  | 'leg-raise';

export type SetType = 'N' | 'W' | 'D' | 'F'; // Normal, Warm-up, Drop, Failure

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment;
  difficulty: 'Pemula' | 'Menengah' | 'Lanjut';
  pattern: MovementPattern;
  instructions: string[];
  tips: string;
  isCustom?: boolean;
}

export interface RoutineExercise {
  id: string;
  exerciseId: string;
  targetSets: number;
  targetReps: string;
  defaultWeightKg: number;
  restSeconds: number;
  notes?: string;
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  color: string;
  estimatedMinutes: number;
  exercises: RoutineExercise[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSet {
  id: string;
  weightKg: number;
  reps: number;
  type: SetType;
  rpe?: number;
  rir?: number;
  completed: boolean;
  isPR?: boolean;
  prType?: 'weight' | 'e1rm' | 'both';
}

export interface WorkoutExerciseLog {
  id: string;
  exerciseId: string;
  restSeconds: number;
  notes?: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  name: string;
  routineId?: string;
  startedAt: string;
  finishedAt: string;
  durationSeconds: number;
  notes?: string;
  exercises: WorkoutExerciseLog[];
  totalVolumeKg: number;
  totalSets: number;
  prCount: number;
}

export interface ActiveWorkoutDraft {
  id: string;
  name: string;
  routineId?: string;
  startedAt: string;
  notes?: string;
  exercises: WorkoutExerciseLog[];
}

export interface BodyMetricEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg?: number;
  bodyFatPct?: number;
  chestCm?: number;
  waistCm?: number;
  armCm?: number;
  thighCm?: number;
  notes?: string;
}

export interface AppSettings {
  unit: WeightUnit;
  theme: ThemeMode;
  effortMode: EffortMode;
  defaultRestSeconds: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  notificationsEnabled: boolean;
  barWeightKg: number;
  showEffortColumn: boolean;
  autoStartRestTimer: boolean;
}

export interface GymKuData {
  version: number;
  settings: AppSettings;
  customExercises: Exercise[];
  routines: Routine[];
  workouts: WorkoutSession[];
  bodyMetrics: BodyMetricEntry[];
  activeDraft: ActiveWorkoutDraft | null;
}

export type NavTab = 'home' | 'workout' | 'catalog' | 'progress' | 'settings';
