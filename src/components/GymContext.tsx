'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BUILT_IN_EXERCISES } from '@/lib/exercises';
import { createEmptyData, DEFAULT_SETTINGS } from '@/lib/seed';
import { loadGymKuData, mergeGymKuData, saveGymKuData } from '@/lib/storage';
import {
  ActiveWorkoutDraft,
  AppSettings,
  BodyMetricEntry,
  Exercise,
  GymKuData,
  NavTab,
  Routine,
  SetType,
  WorkoutExerciseLog,
  WorkoutSession,
  WorkoutSet,
} from '@/lib/types';
import {
  computeExerciseBests,
  estimate1RM,
  generateId,
  playTimerBeep,
  sendRestNotification,
  triggerHaptic,
} from '@/lib/utils';

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  tone?: 'info' | 'success' | 'pr' | 'warning';
}

export interface RestTimerState {
  active: boolean;
  running: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  exerciseName?: string;
}

interface GymContextValue {
  hydrated: boolean;
  data: GymKuData;
  allExercises: Exercise[];
  getExerciseById: (id: string) => Exercise | undefined;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;

  // Custom Exercises
  addCustomExercise: (ex: Omit<Exercise, 'id' | 'isCustom'>) => Exercise;
  deleteCustomExercise: (id: string) => void;

  // Routines
  saveRoutine: (routine: Omit<Routine, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Routine;
  deleteRoutine: (id: string) => void;
  duplicateRoutine: (id: string) => void;

  // Active Workout
  startEmptyWorkout: () => void;
  startRoutineWorkout: (routineId: string) => void;
  discardActiveWorkout: () => void;
  updateActiveDraft: (updater: (draft: ActiveWorkoutDraft) => ActiveWorkoutDraft) => void;
  addExerciseToDraft: (exerciseId: string) => void;
  toggleSetComplete: (exerciseLogId: string, setId: string) => void;
  finishActiveWorkout: () => WorkoutSession | null;
  lastFinishedSession: WorkoutSession | null;
  clearLastFinishedSession: () => void;

  // Workouts History
  deleteWorkout: (id: string) => void;
  saveWorkoutAsRoutine: (workoutId: string) => Routine | null;

  // Body Metrics
  addBodyMetric: (entry: Omit<BodyMetricEntry, 'id'>) => void;
  deleteBodyMetric: (id: string) => void;

  // Data Management
  importData: (incoming: GymKuData, mode: 'replace' | 'merge') => void;
  resetToDemo: () => void;
  clearAllData: () => void;

  // Rest Timer
  restTimer: RestTimerState;
  startRestTimer: (seconds?: number, exerciseName?: string) => void;
  adjustRestTimer: (delta: number) => void;
  toggleRestTimerPause: () => void;
  skipRestTimer: () => void;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Global Modals
  inspectExercise: Exercise | null;
  setInspectExercise: (ex: Exercise | null) => void;
  showPlateCalc: boolean;
  setShowPlateCalc: (open: boolean) => void;
  plateCalcInitialKg: number | undefined;
  openPlateCalcWithWeight: (weightKg: number) => void;
}

const GymContext = createContext<GymContextValue | null>(null);

export function GymProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [data, setData] = useState<GymKuData>(() => createEmptyData());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lastFinishedSession, setLastFinishedSession] = useState<WorkoutSession | null>(null);
  const [inspectExercise, setInspectExercise] = useState<Exercise | null>(null);
  const [showPlateCalc, setShowPlateCalc] = useState(false);
  const [plateCalcInitialKg, setPlateCalcInitialKg] = useState<number | undefined>(undefined);

  const [restTimer, setRestTimer] = useState<RestTimerState>({
    active: false,
    running: false,
    remainingSeconds: 90,
    totalSeconds: 90,
  });

  const restExerciseRef = useRef<string | undefined>(undefined);
  const settingsRef = useRef<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    settingsRef.current = data.settings;
  }, [data.settings]);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    const id = window.setTimeout(() => {
      const loaded = loadGymKuData();
      setData(loaded);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    saveGymKuData(data);
  }, [data, hydrated]);

  // Apply Dark / Light theme class to <html>
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const mode = data.settings.theme;
      const shouldDark = mode === 'dark' || (mode === 'system' && media.matches);
      root.classList.toggle('dark', shouldDark);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', shouldDark ? '#070b14' : '#eef2f8');
      }
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [data.settings.theme]);

  // Register PWA Service Worker
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // silent fail in unsupported dev contexts
      });
    }
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Rest timer ticking
  useEffect(() => {
    if (!restTimer.active || !restTimer.running) return;
    const interval = window.setInterval(() => {
      setRestTimer((prev) => {
        if (!prev.active || !prev.running) return prev;
        if (prev.remainingSeconds <= 1) {
          if (settingsRef.current.soundEnabled) playTimerBeep();
          if (settingsRef.current.vibrationEnabled) triggerHaptic([120, 60, 120, 60, 180]);
          if (settingsRef.current.notificationsEnabled) {
            sendRestNotification(restExerciseRef.current);
          }
          pushToast({
            title: 'Istirahat Selesai!',
            subtitle: restExerciseRef.current
              ? `Lanjut set berikutnya: ${restExerciseRef.current}`
              : 'Waktunya lanjut ke set berikutnya.',
            tone: 'success',
          });
          return {
            ...prev,
            active: false,
            running: false,
            remainingSeconds: 0,
          };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [restTimer.active, restTimer.running, pushToast]);

  const allExercises = useMemo(
    () => [...data.customExercises, ...BUILT_IN_EXERCISES],
    [data.customExercises]
  );

  const getExerciseById = useCallback(
    (id: string) => allExercises.find((e) => e.id === id),
    [allExercises]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const startRestTimer = useCallback(
    (seconds?: number, exerciseName?: string) => {
      const dur = Math.max(5, Math.round(seconds ?? settingsRef.current.defaultRestSeconds));
      restExerciseRef.current = exerciseName;
      setRestTimer({
        active: true,
        running: true,
        remainingSeconds: dur,
        totalSeconds: dur,
        exerciseName,
      });
    },
    []
  );

  const adjustRestTimer = useCallback((delta: number) => {
    setRestTimer((prev) => {
      const next = Math.max(5, prev.remainingSeconds + delta);
      return {
        ...prev,
        remainingSeconds: next,
        totalSeconds: Math.max(prev.totalSeconds, next),
      };
    });
  }, []);

  const toggleRestTimerPause = useCallback(() => {
    setRestTimer((prev) => ({ ...prev, running: !prev.running }));
  }, []);

  const skipRestTimer = useCallback(() => {
    setRestTimer((prev) => ({ ...prev, active: false, running: false, remainingSeconds: 0 }));
  }, []);

  const addCustomExercise = useCallback(
    (ex: Omit<Exercise, 'id' | 'isCustom'>): Exercise => {
      const created: Exercise = {
        ...ex,
        id: generateId('cust'),
        isCustom: true,
      };
      setData((prev) => ({
        ...prev,
        customExercises: [created, ...prev.customExercises],
      }));
      pushToast({
        title: 'Latihan ditambahkan',
        subtitle: created.name,
        tone: 'success',
      });
      return created;
    },
    [pushToast]
  );

  const deleteCustomExercise = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        customExercises: prev.customExercises.filter((e) => e.id !== id),
      }));
      pushToast({ title: 'Latihan custom dihapus', tone: 'info' });
    },
    [pushToast]
  );

  const saveRoutine = useCallback(
    (routineInput: Omit<Routine, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Routine => {
      const now = new Date().toISOString();
      let saved!: Routine;
      setData((prev) => {
        if (routineInput.id) {
          const existing = prev.routines.find((r) => r.id === routineInput.id);
          saved = {
            ...routineInput,
            id: routineInput.id,
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
          };
          return {
            ...prev,
            routines: prev.routines.map((r) => (r.id === routineInput.id ? saved : r)),
          };
        }
        saved = {
          ...routineInput,
          id: generateId('rt'),
          createdAt: now,
          updatedAt: now,
        };
        return {
          ...prev,
          routines: [saved, ...prev.routines],
        };
      });
      pushToast({
        title: routineInput.id ? 'Jadwal diperbarui' : 'Jadwal baru disimpan',
        subtitle: routineInput.name,
        tone: 'success',
      });
      return saved;
    },
    [pushToast]
  );

  const deleteRoutine = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        routines: prev.routines.filter((r) => r.id !== id),
      }));
      pushToast({ title: 'Jadwal dihapus', tone: 'info' });
    },
    [pushToast]
  );

  const duplicateRoutine = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setData((prev) => {
        const src = prev.routines.find((r) => r.id === id);
        if (!src) return prev;
        const copy: Routine = {
          ...src,
          id: generateId('rt'),
          name: `${src.name} (Salinan)`,
          exercises: src.exercises.map((ex) => ({ ...ex, id: generateId('re') })),
          createdAt: now,
          updatedAt: now,
        };
        return { ...prev, routines: [copy, ...prev.routines] };
      });
      pushToast({ title: 'Jadwal diduplikasi', tone: 'success' });
    },
    [pushToast]
  );

  const startEmptyWorkout = useCallback(() => {
    const draft: ActiveWorkoutDraft = {
      id: generateId('draft'),
      name: 'Latihan Bebas',
      startedAt: new Date().toISOString(),
      exercises: [],
    };
    setData((prev) => ({ ...prev, activeDraft: draft }));
    setLastFinishedSession(null);
    setActiveTab('workout');
  }, []);

  const startRoutineWorkout = useCallback(
    (routineId: string) => {
      setData((prev) => {
        const routine = prev.routines.find((r) => r.id === routineId);
        if (!routine) return prev;
        const exercises: WorkoutExerciseLog[] = routine.exercises.map((re) => {
          const best = computeExerciseBests(prev.workouts, re.exerciseId);
          const sets: WorkoutSet[] = Array.from({ length: Math.max(1, re.targetSets) }).map((_, i) => {
            const lastSet = best.lastSets[i];
            const parsedReps = parseInt(re.targetReps.split('-')[0] || '10', 10) || 10;
            return {
              id: generateId('set'),
              weightKg: lastSet ? lastSet.weightKg : re.defaultWeightKg,
              reps: lastSet ? lastSet.reps : parsedReps,
              type: 'N' as SetType,
              completed: false,
            };
          });
          return {
            id: generateId('we'),
            exerciseId: re.exerciseId,
            restSeconds: re.restSeconds || prev.settings.defaultRestSeconds,
            notes: re.notes,
            sets,
          };
        });
        const draft: ActiveWorkoutDraft = {
          id: generateId('draft'),
          name: routine.name,
          routineId: routine.id,
          startedAt: new Date().toISOString(),
          exercises,
        };
        return { ...prev, activeDraft: draft };
      });
      setLastFinishedSession(null);
      setActiveTab('workout');
      pushToast({ title: 'Sesi latihan dimulai!', subtitle: 'Semangat latihan hari ini 🔥', tone: 'info' });
    },
    [pushToast]
  );

  const discardActiveWorkout = useCallback(() => {
    setData((prev) => ({ ...prev, activeDraft: null }));
    skipRestTimer();
    pushToast({ title: 'Sesi dibatalkan', tone: 'info' });
  }, [skipRestTimer, pushToast]);

  const updateActiveDraft = useCallback(
    (updater: (draft: ActiveWorkoutDraft) => ActiveWorkoutDraft) => {
      setData((prev) => {
        if (!prev.activeDraft) return prev;
        return { ...prev, activeDraft: updater(prev.activeDraft) };
      });
    },
    []
  );

  const addExerciseToDraft = useCallback(
    (exerciseId: string) => {
      setData((prev) => {
        if (!prev.activeDraft) return prev;
        const best = computeExerciseBests(prev.workouts, exerciseId);
        const defaultW = best.lastSets[0]?.weightKg ?? 0;
        const defaultR = best.lastSets[0]?.reps ?? 10;
        const newLog: WorkoutExerciseLog = {
          id: generateId('we'),
          exerciseId,
          restSeconds: prev.settings.defaultRestSeconds,
          sets: [
            { id: generateId('set'), weightKg: defaultW, reps: defaultR, type: 'N', completed: false },
            { id: generateId('set'), weightKg: defaultW, reps: defaultR, type: 'N', completed: false },
            { id: generateId('set'), weightKg: defaultW, reps: defaultR, type: 'N', completed: false },
          ],
        };
        return {
          ...prev,
          activeDraft: {
            ...prev.activeDraft,
            exercises: [...prev.activeDraft.exercises, newLog],
          },
        };
      });
      const ex = getExerciseById(exerciseId);
      pushToast({ title: 'Latihan ditambahkan', subtitle: ex?.name, tone: 'success' });
    },
    [getExerciseById, pushToast]
  );

  const toggleSetComplete = useCallback(
    (exerciseLogId: string, setId: string) => {
      let triggeredRest: { seconds: number; name?: string } | null = null;
      let triggeredPR: { name: string; label: string } | null = null;

      setData((prev) => {
        if (!prev.activeDraft) return prev;
        const exLog = prev.activeDraft.exercises.find((e) => e.id === exerciseLogId);
        if (!exLog) return prev;
        const targetSet = exLog.sets.find((s) => s.id === setId);
        if (!targetSet) return prev;

        const willComplete = !targetSet.completed;
        const best = computeExerciseBests(prev.workouts, exLog.exerciseId);
        const exInfo = [...prev.customExercises, ...BUILT_IN_EXERCISES].find((e) => e.id === exLog.exerciseId);

        let isPR = false;
        let prType: WorkoutSet['prType'] | undefined;

        if (willComplete && targetSet.type !== 'W' && targetSet.weightKg > 0 && targetSet.reps > 0) {
          const newE1 = estimate1RM(targetSet.weightKg, targetSet.reps);
          const beatWeight = best.maxWeightKg > 0 && targetSet.weightKg > best.maxWeightKg;
          const beatE1 = best.maxE1RMKg > 0 && newE1 > best.maxE1RMKg;
          if (beatWeight && beatE1) {
            isPR = true;
            prType = 'both';
          } else if (beatWeight) {
            isPR = true;
            prType = 'weight';
          } else if (beatE1) {
            isPR = true;
            prType = 'e1rm';
          }
          if (isPR && exInfo) {
            triggeredPR = {
              name: exInfo.name,
              label:
                prType === 'both'
                  ? 'Rekor Beban & Est. 1RM baru!'
                  : prType === 'weight'
                    ? 'Rekor Beban Maks baru!'
                    : 'Rekor Estimasi 1RM baru!',
            };
          }
        }

        if (willComplete && prev.settings.autoStartRestTimer) {
          triggeredRest = { seconds: exLog.restSeconds, name: exInfo?.name };
        }

        const nextExercises = prev.activeDraft.exercises.map((e) => {
          if (e.id !== exerciseLogId) return e;
          return {
            ...e,
            sets: e.sets.map((s) =>
              s.id === setId
                ? { ...s, completed: willComplete, isPR: willComplete ? isPR : false, prType: willComplete ? prType : undefined }
                : s
            ),
          };
        });

        return {
          ...prev,
          activeDraft: {
            ...prev.activeDraft,
            exercises: nextExercises,
          },
        };
      });

      window.setTimeout(() => {
        if (triggeredPR) {
          triggerHaptic([60, 40, 120]);
          pushToast({
            title: `PR Baru! 🏆 ${triggeredPR.name}`,
            subtitle: triggeredPR.label,
            tone: 'pr',
          });
        } else {
          triggerHaptic(20);
        }
        if (triggeredRest) {
          startRestTimer(triggeredRest.seconds, triggeredRest.name);
        }
      }, 0);
    },
    [pushToast, startRestTimer]
  );

  const finishActiveWorkout = useCallback((): WorkoutSession | null => {
    let finished: WorkoutSession | null = null;
    setData((prev) => {
      if (!prev.activeDraft) return prev;
      const draft = prev.activeDraft;
      const finishedAt = new Date().toISOString();
      const durationSeconds = Math.max(
        60,
        Math.floor((new Date(finishedAt).getTime() - new Date(draft.startedAt).getTime()) / 1000)
      );

      let totalVolumeKg = 0;
      let totalSets = 0;
      let prCount = 0;

      const keptExercises: WorkoutExerciseLog[] = draft.exercises
        .map((e) => {
          const completedSets = e.sets.filter((s) => s.completed);
          for (const s of completedSets) {
            totalSets++;
            if (s.type !== 'W') {
              totalVolumeKg += Math.max(0, s.weightKg) * Math.max(0, s.reps);
            }
            if (s.isPR) prCount++;
          }
          return { ...e, sets: completedSets };
        })
        .filter((e) => e.sets.length > 0);

      if (keptExercises.length === 0) return prev;

      finished = {
        id: generateId('wk'),
        name: draft.name.trim() || 'Latihan',
        routineId: draft.routineId,
        startedAt: draft.startedAt,
        finishedAt,
        durationSeconds,
        notes: draft.notes,
        exercises: keptExercises,
        totalVolumeKg: Math.round(totalVolumeKg),
        totalSets,
        prCount,
      };

      return {
        ...prev,
        activeDraft: null,
        workouts: [finished, ...prev.workouts],
      };
    });

    if (finished) {
      skipRestTimer();
      setLastFinishedSession(finished);
      triggerHaptic([80, 40, 120]);
    }
    return finished;
  }, [skipRestTimer]);

  const clearLastFinishedSession = useCallback(() => setLastFinishedSession(null), []);

  const deleteWorkout = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        workouts: prev.workouts.filter((w) => w.id !== id),
      }));
      pushToast({ title: 'Riwayat sesi dihapus', tone: 'info' });
    },
    [pushToast]
  );

  const saveWorkoutAsRoutine = useCallback(
    (workoutId: string): Routine | null => {
      let created: Routine | null = null;
      const now = new Date().toISOString();
      setData((prev) => {
        const wk = prev.workouts.find((w) => w.id === workoutId);
        if (!wk) return prev;
        created = {
          id: generateId('rt'),
          name: `${wk.name} (Template)`,
          description: `Dibuat dari riwayat latihan tanggal ${new Date(wk.finishedAt).toLocaleDateString('id-ID')}.`,
          color: '#6366f1',
          estimatedMinutes: Math.max(20, Math.round(wk.durationSeconds / 60)),
          exercises: wk.exercises.map((e) => {
            const firstNormal = e.sets.find((s) => s.type !== 'W') ?? e.sets[0];
            return {
              id: generateId('re'),
              exerciseId: e.exerciseId,
              targetSets: e.sets.length,
              targetReps: String(firstNormal?.reps ?? 10),
              defaultWeightKg: firstNormal?.weightKg ?? 0,
              restSeconds: e.restSeconds,
            };
          }),
          createdAt: now,
          updatedAt: now,
        };
        return { ...prev, routines: [created, ...prev.routines] };
      });
      if (created) {
        pushToast({ title: 'Disimpan sebagai jadwal!', subtitle: (created as Routine).name, tone: 'success' });
      }
      return created;
    },
    [pushToast]
  );

  const addBodyMetric = useCallback(
    (entry: Omit<BodyMetricEntry, 'id'>) => {
      const created: BodyMetricEntry = { ...entry, id: generateId('bm') };
      setData((prev) => ({
        ...prev,
        bodyMetrics: [...prev.bodyMetrics, created].sort((a, b) => a.date.localeCompare(b.date)),
      }));
      pushToast({ title: 'Metrik tubuh disimpan', tone: 'success' });
    },
    [pushToast]
  );

  const deleteBodyMetric = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        bodyMetrics: prev.bodyMetrics.filter((b) => b.id !== id),
      }));
      pushToast({ title: 'Catatan metrik dihapus', tone: 'info' });
    },
    [pushToast]
  );

  const importData = useCallback(
    (incoming: GymKuData, mode: 'replace' | 'merge') => {
      setData((prev) => (mode === 'replace' ? incoming : mergeGymKuData(prev, incoming)));
      pushToast({
        title: mode === 'replace' ? 'Data berhasil dipulihkan!' : 'Data berhasil digabungkan!',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const resetToDemo = useCallback(() => {
    window.localStorage.removeItem('gymku_data_v1');
    setData(loadGymKuData());
    setLastFinishedSession(null);
    skipRestTimer();
    pushToast({ title: 'Data contoh dimuat ulang', tone: 'info' });
  }, [skipRestTimer, pushToast]);

  const clearAllData = useCallback(() => {
    setData((prev) => createEmptyData(prev.settings));
    setLastFinishedSession(null);
    skipRestTimer();
    pushToast({ title: 'Semua data latihan dikosongkan', tone: 'info' });
  }, [skipRestTimer, pushToast]);

  const openPlateCalcWithWeight = useCallback((weightKg: number) => {
    setPlateCalcInitialKg(weightKg);
    setShowPlateCalc(true);
  }, []);

  return (
    <GymContext.Provider
      value={{
        hydrated,
        data,
        allExercises,
        getExerciseById,
        activeTab,
        setActiveTab,
        updateSettings,
        addCustomExercise,
        deleteCustomExercise,
        saveRoutine,
        deleteRoutine,
        duplicateRoutine,
        startEmptyWorkout,
        startRoutineWorkout,
        discardActiveWorkout,
        updateActiveDraft,
        addExerciseToDraft,
        toggleSetComplete,
        finishActiveWorkout,
        lastFinishedSession,
        clearLastFinishedSession,
        deleteWorkout,
        saveWorkoutAsRoutine,
        addBodyMetric,
        deleteBodyMetric,
        importData,
        resetToDemo,
        clearAllData,
        restTimer,
        startRestTimer,
        adjustRestTimer,
        toggleRestTimerPause,
        skipRestTimer,
        toasts,
        pushToast,
        dismissToast,
        inspectExercise,
        setInspectExercise,
        showPlateCalc,
        setShowPlateCalc,
        plateCalcInitialKg,
        openPlateCalcWithWeight,
      }}
    >
      {children}
    </GymContext.Provider>
  );
}

export function useGym() {
  const ctx = useContext(GymContext);
  if (!ctx) throw new Error('useGym must be used within GymProvider');
  return ctx;
}
