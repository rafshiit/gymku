'use client';

import React from 'react';
import { useGym } from './GymContext';
import { LiquidNavbar } from './LiquidNavbar';
import { HomeView } from './HomeView';
import { WorkoutView } from './WorkoutView';
import { CatalogView } from './CatalogView';
import { ProgressView } from './ProgressView';
import { SettingsView } from './SettingsView';
import { RestTimerFloating } from './RestTimerFloating';
import { ExerciseDetailModal } from './ExerciseDetailModal';
import { PlateCalculatorModal } from './PlateCalculatorModal';
import { ToastStack } from './ToastStack';

export function GymApp() {
  const {
    hydrated,
    activeTab,
    setActiveTab,
    data,
    inspectExercise,
    setInspectExercise,
    restTimer,
  } = useGym();

  if (!hydrated) {
    return (
      <div className="relative flex min-h-dvh items-center justify-center">
        <div className="ambient-bg" aria-hidden="true" />
        <div className="glass-card flex flex-col items-center gap-3 rounded-[28px] px-8 py-6">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-[var(--accent)] border-t-transparent" />
          <span className="text-sm font-semibold text-[var(--text-secondary)]">Memuat GymKu...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh">
      {/* Ambient gradient orbs behind all liquid glass elements */}
      <div className="ambient-bg" aria-hidden="true" />

      {/* Subtle status-bar blur scrim so scrolled content never clashes with iPhone notch */}
      <div className="safe-status-scrim" aria-hidden="true" />

      {/* Draggable Liquid Glass Navbar (TOP on desktop, BOTTOM on mobile) */}
      <LiquidNavbar
        activeTab={activeTab}
        onChange={setActiveTab}
        hasActiveWorkout={Boolean(data.activeDraft)}
      />

      {/* Main Content Container (respects iPhone safe-area-inset-top/bottom/left/right on all tabs) */}
      <main
        className={`mx-auto w-full max-w-5xl transition-all ${
          restTimer.active ? 'safe-main-padding-timer' : 'safe-main-padding'
        }`}
      >
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'workout' && <WorkoutView />}
        {activeTab === 'catalog' && <CatalogView />}
        {activeTab === 'progress' && <ProgressView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Floating Rest Timer */}
      <RestTimerFloating />

      {/* Modals & Toasts */}
      <ExerciseDetailModal
        exercise={inspectExercise}
        onClose={() => setInspectExercise(null)}
      />
      <PlateCalculatorModal />
      <ToastStack />
    </div>
  );
}
