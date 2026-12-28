'use client';

import React, { useState } from 'react';
import { Minus, Pause, Play, Plus, Timer, X } from 'lucide-react';
import { formatClock } from '@/lib/utils';
import { useGym } from './GymContext';

const PRESETS = [30, 60, 90, 120, 180];

export function RestTimerFloating() {
  const {
    restTimer,
    adjustRestTimer,
    toggleRestTimerPause,
    skipRestTimer,
    startRestTimer,
  } = useGym();
  const [expanded, setExpanded] = useState(false);

  if (!restTimer.active) return null;

  const progress =
    restTimer.totalSeconds > 0
      ? Math.max(0, Math.min(1, restTimer.remainingSeconds / restTimer.totalSeconds))
      : 0;
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - progress);

  return (
    <div
      className="fixed left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-[400px] -translate-x-1/2 transition-all duration-300 bottom-[calc(5.2rem+env(safe-area-inset-bottom))] md:bottom-5 md:left-auto md:right-5 md:translate-x-0 md:max-w-[340px]"
    >
      <div className="glass-strong animate-float-in rounded-[24px] p-3 shadow-2xl">
        <div className="flex items-center gap-3">
          {/* Circular progress ring */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center"
            aria-label="Detail timer istirahat"
          >
            <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44">
              <circle
                cx="22"
                cy="22"
                r={r}
                stroke="currentColor"
                strokeWidth="3.5"
                fill="none"
                className="text-black/10 dark:text-white/10"
              />
              <circle
                cx="22"
                cy="22"
                r={r}
                stroke="var(--accent)"
                strokeWidth="3.5"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={offset}
                className="transition-[stroke-dashoffset] duration-700 linear"
              />
            </svg>
            <Timer className="h-4 w-4 text-[var(--accent)]" />
          </button>

          {/* Countdown & label */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="min-w-0 flex-1 text-left"
          >
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold tracking-tight">
                {formatClock(restTimer.remainingSeconds)}
              </span>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                {restTimer.running ? 'Istirahat' : 'Dijeda'}
              </span>
            </div>
            {restTimer.exerciseName && (
              <div className="truncate text-[11px] text-[var(--text-secondary)]">
                {restTimer.exerciseName}
              </div>
            )}
          </button>

          {/* Quick Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => adjustRestTimer(-15)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-xs font-semibold hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20"
              aria-label="Kurangi 15 detik"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleRestTimerPause}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-md hover:brightness-110"
              aria-label={restTimer.running ? 'Jeda timer' : 'Lanjutkan timer'}
            >
              {restTimer.running ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => adjustRestTimer(15)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-xs font-semibold hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20"
              aria-label="Tambah 15 detik"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={skipRestTimer}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/15 text-rose-500 hover:bg-rose-500/25"
              aria-label="Lewati istirahat"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Preset bar */}
        {expanded && (
          <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
            {PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => startRestTimer(sec, restTimer.exerciseName)}
                className="flex-1 rounded-full bg-black/5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--accent)] hover:text-white dark:bg-white/10 transition"
              >
                {sec >= 60 ? `${sec / 60}m` : `${sec}d`}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
