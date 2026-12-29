'use client';

import React, { useState } from 'react';
import { formatClock } from '@/lib/utils';
import { useGym } from './GymContext';
import { FloatCard, SecondaryButton } from './kit';

const PRESETS = [30, 60, 90, 120, 180];

/* Kartu melayang berisi hitung mundur. Ketuk untuk membuka kontrolnya. */
export function RestTimerCard({ tilt = 0 }: { tilt?: number }) {
  const { restTimer, adjustRestTimer, toggleRestTimerPause, skipRestTimer, startRestTimer } = useGym();
  const [expanded, setExpanded] = useState(false);

  if (!restTimer.active) return null;

  const progress =
    restTimer.totalSeconds > 0
      ? Math.max(0, Math.min(1, restTimer.remainingSeconds / restTimer.totalSeconds))
      : 0;

  return (
    <FloatCard tilt={expanded ? 0 : tilt}>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-label={`Istirahat, sisa ${formatClock(restTimer.remainingSeconds)}. Buka kontrol timer`}
        className="-my-2.5 flex min-h-11 w-full items-center gap-3"
      >
        <span className="text-sub">{restTimer.running ? 'Istirahat' : 'Dijeda'}</span>
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--accent-soft)]">
          <span
            className="block h-full origin-left rounded-full bg-[var(--btn)] transition-transform duration-700 ease-linear"
            style={{ transform: `scaleX(${progress})` }}
          />
        </span>
        <span className="text-body font-semibold tabular-nums">{formatClock(restTimer.remainingSeconds)}</span>
      </button>

      {expanded && (
        <div className="mt-3 space-y-2">
          <div className="grid grid-cols-4 gap-2">
            <SecondaryButton className="px-1" aria-label="Kurangi 15 detik" onClick={() => adjustRestTimer(-15)}>
              −15
            </SecondaryButton>
            <SecondaryButton className="px-1" onClick={toggleRestTimerPause}>
              {restTimer.running ? 'Jeda' : 'Lanjut'}
            </SecondaryButton>
            <SecondaryButton className="px-1" aria-label="Tambah 15 detik" onClick={() => adjustRestTimer(15)}>
              +15
            </SecondaryButton>
            <SecondaryButton className="px-1" onClick={skipRestTimer}>
              Lewati
            </SecondaryButton>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {PRESETS.map((sec) => (
              <SecondaryButton
                key={sec}
                className="px-1 tabular-nums"
                aria-label={`Mulai ulang timer ${sec} detik`}
                onClick={() => startRestTimer(sec, restTimer.exerciseName)}
              >
                {formatClock(sec)}
              </SecondaryButton>
            ))}
          </div>
        </div>
      )}
    </FloatCard>
  );
}

export function RestTimerFloating() {
  const { restTimer } = useGym();
  if (!restTimer.active) return null;
  return (
    <div className="safe-timer-pos fixed left-1/2 z-30 w-[calc(100%-2rem)] max-w-[420px] -translate-x-1/2 lg:left-auto lg:right-6 lg:w-[360px] lg:translate-x-0">
      <RestTimerCard />
    </div>
  );
}
