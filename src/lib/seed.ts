import { AppSettings, BodyMetricEntry, GymKuData, Routine, WorkoutSession } from './types';

export const DATA_VERSION = 1;

export const DEFAULT_SETTINGS: AppSettings = {
  unit: 'kg',
  theme: 'system',
  effortMode: 'rpe',
  defaultRestSeconds: 90,
  soundEnabled: true,
  vibrationEnabled: true,
  notificationsEnabled: false,
  barWeightKg: 20,
  showEffortColumn: true,
  autoStartRestTimer: true,
};

function daysAgoISO(daysAgo: number, hour = 18, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function dateOnlyDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const INITIAL_ROUTINES: Routine[] = [
  {
    id: 'rt_push',
    name: 'Push Day (Dada, Bahu, Triceps)',
    description: 'Fokus otot dorong tubuh bagian atas dengan kombinasi beban kompound dan isolasi.',
    color: '#3b82f6',
    estimatedMinutes: 60,
    createdAt: daysAgoISO(30),
    updatedAt: daysAgoISO(3),
    exercises: [
      { id: 're_p1', exerciseId: 'bench-press', targetSets: 4, targetReps: '6-8', defaultWeightKg: 60, restSeconds: 120 },
      { id: 're_p2', exerciseId: 'incline-db-press', targetSets: 3, targetReps: '8-10', defaultWeightKg: 20, restSeconds: 90 },
      { id: 're_p3', exerciseId: 'overhead-press', targetSets: 3, targetReps: '8-10', defaultWeightKg: 35, restSeconds: 90 },
      { id: 're_p4', exerciseId: 'lateral-raise', targetSets: 3, targetReps: '12-15', defaultWeightKg: 8, restSeconds: 60 },
      { id: 're_p5', exerciseId: 'tricep-pushdown', targetSets: 3, targetReps: '10-12', defaultWeightKg: 25, restSeconds: 60 },
    ],
  },
  {
    id: 'rt_pull',
    name: 'Pull Day (Punggung & Biceps)',
    description: 'Bangun punggung lebar dan tebal serta kekuatan tarikan dengan biceps finisher.',
    color: '#0ea5e9',
    estimatedMinutes: 55,
    createdAt: daysAgoISO(30),
    updatedAt: daysAgoISO(2),
    exercises: [
      { id: 're_pl1', exerciseId: 'lat-pulldown', targetSets: 4, targetReps: '8-12', defaultWeightKg: 45, restSeconds: 90 },
      { id: 're_pl2', exerciseId: 'barbell-row', targetSets: 4, targetReps: '8-10', defaultWeightKg: 50, restSeconds: 120 },
      { id: 're_pl3', exerciseId: 'seated-cable-row', targetSets: 3, targetReps: '10-12', defaultWeightKg: 40, restSeconds: 90 },
      { id: 're_pl4', exerciseId: 'face-pull', targetSets: 3, targetReps: '12-15', defaultWeightKg: 15, restSeconds: 60 },
      { id: 're_pl5', exerciseId: 'barbell-curl', targetSets: 3, targetReps: '10-12', defaultWeightKg: 25, restSeconds: 60 },
    ],
  },
  {
    id: 'rt_legs',
    name: 'Leg Day (Kaki & Core)',
    description: 'Latihan kaki menyeluruh untuk kekuatan paha depan, hamstring, glutes, dan betis.',
    color: '#10b981',
    estimatedMinutes: 65,
    createdAt: daysAgoISO(30),
    updatedAt: daysAgoISO(1),
    exercises: [
      { id: 're_l1', exerciseId: 'barbell-squat', targetSets: 4, targetReps: '6-8', defaultWeightKg: 80, restSeconds: 150 },
      { id: 're_l2', exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '8-10', defaultWeightKg: 60, restSeconds: 120 },
      { id: 're_l3', exerciseId: 'leg-press', targetSets: 3, targetReps: '10-12', defaultWeightKg: 120, restSeconds: 90 },
      { id: 're_l4', exerciseId: 'leg-curl', targetSets: 3, targetReps: '10-12', defaultWeightKg: 35, restSeconds: 60 },
      { id: 're_l5', exerciseId: 'calf-raise', targetSets: 4, targetReps: '12-15', defaultWeightKg: 50, restSeconds: 60 },
    ],
  },
  {
    id: 'rt_upper',
    name: 'Upper Body Balanced',
    description: 'Sesi tubuh atas lengkap dalam 50 menit untuk jadwal sibuk.',
    color: '#8b5cf6',
    estimatedMinutes: 50,
    createdAt: daysAgoISO(25),
    updatedAt: daysAgoISO(5),
    exercises: [
      { id: 're_u1', exerciseId: 'bench-press', targetSets: 3, targetReps: '8', defaultWeightKg: 60, restSeconds: 90 },
      { id: 're_u2', exerciseId: 'seated-cable-row', targetSets: 3, targetReps: '10', defaultWeightKg: 40, restSeconds: 90 },
      { id: 're_u3', exerciseId: 'overhead-press', targetSets: 3, targetReps: '8-10', defaultWeightKg: 35, restSeconds: 90 },
      { id: 're_u4', exerciseId: 'hammer-curl', targetSets: 3, targetReps: '10-12', defaultWeightKg: 12, restSeconds: 60 },
      { id: 're_u5', exerciseId: 'overhead-tricep-ext', targetSets: 3, targetReps: '10-12', defaultWeightKg: 16, restSeconds: 60 },
    ],
  },
];

export const INITIAL_WORKOUTS: WorkoutSession[] = [
  {
    id: 'wk_demo_1',
    name: 'Push Day (Dada, Bahu, Triceps)',
    routineId: 'rt_push',
    startedAt: daysAgoISO(12, 17, 30),
    finishedAt: daysAgoISO(12, 18, 28),
    durationSeconds: 3480,
    totalVolumeKg: 4120,
    totalSets: 13,
    prCount: 0,
    exercises: [
      {
        id: 'we_1a',
        exerciseId: 'bench-press',
        restSeconds: 120,
        sets: [
          { id: 's1', weightKg: 40, reps: 10, type: 'W', completed: true },
          { id: 's2', weightKg: 55, reps: 8, type: 'N', rpe: 8, completed: true },
          { id: 's3', weightKg: 55, reps: 8, type: 'N', rpe: 8.5, completed: true },
          { id: 's4', weightKg: 55, reps: 7, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_1b',
        exerciseId: 'incline-db-press',
        restSeconds: 90,
        sets: [
          { id: 's5', weightKg: 18, reps: 10, type: 'N', rpe: 8, completed: true },
          { id: 's6', weightKg: 18, reps: 10, type: 'N', rpe: 8.5, completed: true },
          { id: 's7', weightKg: 18, reps: 9, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_1c',
        exerciseId: 'lateral-raise',
        restSeconds: 60,
        sets: [
          { id: 's8', weightKg: 7, reps: 14, type: 'N', completed: true },
          { id: 's9', weightKg: 7, reps: 12, type: 'N', completed: true },
          { id: 's10', weightKg: 7, reps: 12, type: 'N', completed: true },
        ],
      },
      {
        id: 'we_1d',
        exerciseId: 'tricep-pushdown',
        restSeconds: 60,
        sets: [
          { id: 's11', weightKg: 22.5, reps: 12, type: 'N', completed: true },
          { id: 's12', weightKg: 22.5, reps: 12, type: 'N', completed: true },
          { id: 's13', weightKg: 22.5, reps: 10, type: 'N', completed: true },
        ],
      },
    ],
  },
  {
    id: 'wk_demo_2',
    name: 'Pull Day (Punggung & Biceps)',
    routineId: 'rt_pull',
    startedAt: daysAgoISO(9, 18, 0),
    finishedAt: daysAgoISO(9, 18, 52),
    durationSeconds: 3120,
    totalVolumeKg: 4230,
    totalSets: 12,
    prCount: 0,
    exercises: [
      {
        id: 'we_2a',
        exerciseId: 'lat-pulldown',
        restSeconds: 90,
        sets: [
          { id: 's21', weightKg: 45, reps: 10, type: 'N', rpe: 8, completed: true },
          { id: 's22', weightKg: 45, reps: 10, type: 'N', rpe: 8.5, completed: true },
          { id: 's23', weightKg: 45, reps: 9, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_2b',
        exerciseId: 'barbell-row',
        restSeconds: 120,
        sets: [
          { id: 's24', weightKg: 47.5, reps: 10, type: 'N', rpe: 8, completed: true },
          { id: 's25', weightKg: 47.5, reps: 9, type: 'N', rpe: 8.5, completed: true },
          { id: 's26', weightKg: 47.5, reps: 9, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_2c',
        exerciseId: 'seated-cable-row',
        restSeconds: 90,
        sets: [
          { id: 's27', weightKg: 40, reps: 12, type: 'N', completed: true },
          { id: 's28', weightKg: 40, reps: 12, type: 'N', completed: true },
          { id: 's29', weightKg: 40, reps: 10, type: 'N', completed: true },
        ],
      },
      {
        id: 'we_2d',
        exerciseId: 'barbell-curl',
        restSeconds: 60,
        sets: [
          { id: 's30', weightKg: 22.5, reps: 10, type: 'N', completed: true },
          { id: 's31', weightKg: 22.5, reps: 10, type: 'N', completed: true },
          { id: 's32', weightKg: 22.5, reps: 9, type: 'N', completed: true },
        ],
      },
    ],
  },
  {
    id: 'wk_demo_3',
    name: 'Leg Day (Kaki & Core)',
    routineId: 'rt_legs',
    startedAt: daysAgoISO(6, 17, 15),
    finishedAt: daysAgoISO(6, 18, 20),
    durationSeconds: 3900,
    totalVolumeKg: 6680,
    totalSets: 12,
    prCount: 1,
    exercises: [
      {
        id: 'we_3a',
        exerciseId: 'barbell-squat',
        restSeconds: 150,
        sets: [
          { id: 's41', weightKg: 75, reps: 8, type: 'N', rpe: 8, completed: true },
          { id: 's42', weightKg: 77.5, reps: 7, type: 'N', rpe: 8.5, completed: true, isPR: true, prType: 'both' },
          { id: 's43', weightKg: 77.5, reps: 6, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_3b',
        exerciseId: 'romanian-deadlift',
        restSeconds: 120,
        sets: [
          { id: 's44', weightKg: 55, reps: 10, type: 'N', completed: true },
          { id: 's45', weightKg: 55, reps: 10, type: 'N', completed: true },
          { id: 's46', weightKg: 55, reps: 10, type: 'N', completed: true },
        ],
      },
      {
        id: 'we_3c',
        exerciseId: 'leg-press',
        restSeconds: 90,
        sets: [
          { id: 's47', weightKg: 110, reps: 12, type: 'N', completed: true },
          { id: 's48', weightKg: 110, reps: 12, type: 'N', completed: true },
          { id: 's49', weightKg: 110, reps: 10, type: 'N', completed: true },
        ],
      },
      {
        id: 'we_3d',
        exerciseId: 'calf-raise',
        restSeconds: 60,
        sets: [
          { id: 's50', weightKg: 50, reps: 15, type: 'N', completed: true },
          { id: 's51', weightKg: 50, reps: 15, type: 'N', completed: true },
          { id: 's52', weightKg: 50, reps: 14, type: 'N', completed: true },
        ],
      },
    ],
  },
  {
    id: 'wk_demo_4',
    name: 'Push Day (Dada, Bahu, Triceps)',
    routineId: 'rt_push',
    startedAt: daysAgoISO(3, 18, 10),
    finishedAt: daysAgoISO(3, 19, 8),
    durationSeconds: 3480,
    totalVolumeKg: 4465,
    totalSets: 13,
    prCount: 2,
    exercises: [
      {
        id: 'we_4a',
        exerciseId: 'bench-press',
        restSeconds: 120,
        sets: [
          { id: 's61', weightKg: 40, reps: 10, type: 'W', completed: true },
          { id: 's62', weightKg: 60, reps: 8, type: 'N', rpe: 8, completed: true, isPR: true, prType: 'both' },
          { id: 's63', weightKg: 60, reps: 8, type: 'N', rpe: 8.5, completed: true },
          { id: 's64', weightKg: 60, reps: 7, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_4b',
        exerciseId: 'incline-db-press',
        restSeconds: 90,
        sets: [
          { id: 's65', weightKg: 20, reps: 10, type: 'N', rpe: 8.5, completed: true, isPR: true, prType: 'both' },
          { id: 's66', weightKg: 20, reps: 9, type: 'N', rpe: 9, completed: true },
          { id: 's67', weightKg: 20, reps: 9, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_4c',
        exerciseId: 'lateral-raise',
        restSeconds: 60,
        sets: [
          { id: 's68', weightKg: 8, reps: 12, type: 'N', completed: true },
          { id: 's69', weightKg: 8, reps: 12, type: 'N', completed: true },
          { id: 's70', weightKg: 8, reps: 12, type: 'N', completed: true },
        ],
      },
      {
        id: 'we_4d',
        exerciseId: 'tricep-pushdown',
        restSeconds: 60,
        sets: [
          { id: 's71', weightKg: 25, reps: 12, type: 'N', completed: true },
          { id: 's72', weightKg: 25, reps: 11, type: 'N', completed: true },
          { id: 's73', weightKg: 25, reps: 10, type: 'N', completed: true },
        ],
      },
    ],
  },
  {
    id: 'wk_demo_5',
    name: 'Pull Day (Punggung & Biceps)',
    routineId: 'rt_pull',
    startedAt: daysAgoISO(1, 17, 45),
    finishedAt: daysAgoISO(1, 18, 38),
    durationSeconds: 3180,
    totalVolumeKg: 4610,
    totalSets: 12,
    prCount: 1,
    exercises: [
      {
        id: 'we_5a',
        exerciseId: 'lat-pulldown',
        restSeconds: 90,
        sets: [
          { id: 's81', weightKg: 47.5, reps: 10, type: 'N', rpe: 8, completed: true, isPR: true, prType: 'both' },
          { id: 's82', weightKg: 47.5, reps: 10, type: 'N', rpe: 8.5, completed: true },
          { id: 's83', weightKg: 47.5, reps: 9, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_5b',
        exerciseId: 'barbell-row',
        restSeconds: 120,
        sets: [
          { id: 's84', weightKg: 50, reps: 10, type: 'N', rpe: 8, completed: true },
          { id: 's85', weightKg: 50, reps: 9, type: 'N', rpe: 8.5, completed: true },
          { id: 's86', weightKg: 50, reps: 9, type: 'N', rpe: 9, completed: true },
        ],
      },
      {
        id: 'we_5c',
        exerciseId: 'seated-cable-row',
        restSeconds: 90,
        sets: [
          { id: 's87', weightKg: 42.5, reps: 12, type: 'N', completed: true },
          { id: 's88', weightKg: 42.5, reps: 11, type: 'N', completed: true },
          { id: 's89', weightKg: 42.5, reps: 10, type: 'N', completed: true },
        ],
      },
      {
        id: 'we_5d',
        exerciseId: 'barbell-curl',
        restSeconds: 60,
        sets: [
          { id: 's90', weightKg: 25, reps: 10, type: 'N', completed: true },
          { id: 's91', weightKg: 25, reps: 10, type: 'N', completed: true },
          { id: 's92', weightKg: 25, reps: 9, type: 'N', completed: true },
        ],
      },
    ],
  },
];

export const INITIAL_BODY_METRICS: BodyMetricEntry[] = [
  { id: 'bm_1', date: dateOnlyDaysAgo(28), weightKg: 72.4, bodyFatPct: 18.2, chestCm: 97, waistCm: 83, armCm: 34.5, thighCm: 56 },
  { id: 'bm_2', date: dateOnlyDaysAgo(21), weightKg: 71.9, bodyFatPct: 17.8, chestCm: 97.5, waistCm: 82.2, armCm: 34.7, thighCm: 56.2 },
  { id: 'bm_3', date: dateOnlyDaysAgo(14), weightKg: 71.5, bodyFatPct: 17.3, chestCm: 98, waistCm: 81.5, armCm: 35.0, thighCm: 56.5 },
  { id: 'bm_4', date: dateOnlyDaysAgo(7), weightKg: 71.2, bodyFatPct: 16.9, chestCm: 98.2, waistCm: 80.8, armCm: 35.2, thighCm: 56.8 },
  { id: 'bm_5', date: dateOnlyDaysAgo(1), weightKg: 70.9, bodyFatPct: 16.5, chestCm: 98.5, waistCm: 80.2, armCm: 35.5, thighCm: 57.0 },
];

export function createSeedData(): GymKuData {
  return {
    version: DATA_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    customExercises: [],
    routines: INITIAL_ROUTINES,
    workouts: INITIAL_WORKOUTS,
    bodyMetrics: INITIAL_BODY_METRICS,
    activeDraft: null,
  };
}

export function createEmptyData(keepSettings?: AppSettings): GymKuData {
  return {
    version: DATA_VERSION,
    settings: keepSettings ? { ...keepSettings } : { ...DEFAULT_SETTINGS },
    customExercises: [],
    routines: [],
    workouts: [],
    bodyMetrics: [],
    activeDraft: null,
  };
}
