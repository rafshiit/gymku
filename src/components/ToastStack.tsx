'use client';

import React from 'react';
import { CheckCircle2, Info, Trophy, AlertTriangle, X } from 'lucide-react';
import { useGym } from './GymContext';

export function ToastStack() {
  const { toasts, dismissToast } = useGym();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed left-1/2 top-4 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:top-22">
      {toasts.map((t) => {
        const icon =
          t.tone === 'pr' ? (
            <Trophy className="h-4.5 w-4.5 text-amber-500" />
          ) : t.tone === 'success' ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
          ) : t.tone === 'warning' ? (
            <AlertTriangle className="h-4.5 w-4.5 text-amber-500" />
          ) : (
            <Info className="h-4.5 w-4.5 text-[var(--accent)]" />
          );

        return (
          <div
            key={t.id}
            className={`glass-strong animate-float-in pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3 shadow-2xl ${
              t.tone === 'pr' ? 'ring-1 ring-amber-400/50' : ''
            }`}
          >
            <div className="shrink-0">{icon}</div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{t.title}</div>
              {t.subtitle && (
                <div className="truncate text-xs text-[var(--text-secondary)]">
                  {t.subtitle}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Tutup notifikasi"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
