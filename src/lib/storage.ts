import { createSeedData, DATA_VERSION, DEFAULT_SETTINGS } from './seed';
import { GymKuData } from './types';
import { getTodayISO } from './utils';

export const STORAGE_KEY = 'gymku_data_v1';

export function loadGymKuData(): GymKuData {
  if (typeof window === 'undefined') {
    return createSeedData();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveGymKuData(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<GymKuData>;
    return normalizeData(parsed);
  } catch {
    return createSeedData();
  }
}

export function saveGymKuData(data: GymKuData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage quota or private mode
  }
}

export function normalizeData(parsed: Partial<GymKuData>): GymKuData {
  return {
    version: typeof parsed.version === 'number' ? parsed.version : DATA_VERSION,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(parsed.settings ?? {}),
    },
    customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
    routines: Array.isArray(parsed.routines) ? parsed.routines : [],
    workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
    bodyMetrics: Array.isArray(parsed.bodyMetrics) ? parsed.bodyMetrics : [],
    activeDraft: parsed.activeDraft ?? null,
  };
}

export function exportGymKuJSON(data: GymKuData): void {
  const payload = {
    app: 'GymKu',
    exportedAt: new Date().toISOString(),
    ...data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gymku-backup-${getTodayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface ImportSummary {
  data: GymKuData;
  routinesCount: number;
  workoutsCount: number;
  customExercisesCount: number;
  bodyMetricsCount: number;
  exportedAt?: string;
}

export function parseImportJSON(rawText: string): ImportSummary {
  const parsed = JSON.parse(rawText) as Partial<GymKuData> & { exportedAt?: string };
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    (!Array.isArray(parsed.routines) &&
      !Array.isArray(parsed.workouts) &&
      !Array.isArray(parsed.customExercises) &&
      !Array.isArray(parsed.bodyMetrics))
  ) {
    throw new Error('Format file JSON tidak sesuai dengan backup GymKu.');
  }
  const normalized = normalizeData(parsed);
  return {
    data: normalized,
    routinesCount: normalized.routines.length,
    workoutsCount: normalized.workouts.length,
    customExercisesCount: normalized.customExercises.length,
    bodyMetricsCount: normalized.bodyMetrics.length,
    exportedAt: parsed.exportedAt,
  };
}

function mergeById<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of existing) map.set(item.id, item);
  for (const item of incoming) map.set(item.id, item);
  return Array.from(map.values());
}

export function mergeGymKuData(current: GymKuData, incoming: GymKuData): GymKuData {
  return {
    version: DATA_VERSION,
    settings: { ...current.settings },
    customExercises: mergeById(current.customExercises, incoming.customExercises),
    routines: mergeById(current.routines, incoming.routines),
    workouts: mergeById(current.workouts, incoming.workouts).sort(
      (a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime()
    ),
    bodyMetrics: mergeById(current.bodyMetrics, incoming.bodyMetrics).sort((a, b) =>
      a.date.localeCompare(b.date)
    ),
    activeDraft: current.activeDraft ?? incoming.activeDraft,
  };
}
