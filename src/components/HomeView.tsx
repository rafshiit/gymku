'use client';

import React, { useMemo, useState } from 'react';
import { SlidersHorizontal } from '@phosphor-icons/react';
import { useGym } from './GymContext';
import { FloatCard, Header, Hero, List, PrimaryButton, Row, Screen, Unit, WeekStrip } from './kit';
import {
  computeWeeklyCount,
  daysSince,
  formatDaysAgo,
  formatWeight,
  rankRoutines,
  shortName,
} from '@/lib/utils';

export function HomeView() {
  const { data, getExerciseById, setActiveTab, startEmptyWorkout, startRoutineWorkout } = useGym();
  const { workouts, routines, activeDraft } = data;
  const unit = data.settings.unit;
  const [pickedId, setPickedId] = useState<string | null>(null);

  const ranked = useMemo(() => rankRoutines(routines, workouts), [routines, workouts]);
  const plan = ranked.find((r) => r.routine.id === pickedId) ?? ranked[0];
  const others = ranked.filter((r) => r !== plan);

  const todayLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const week = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const ago = 6 - i;
        const date = new Date();
        date.setDate(date.getDate() - ago);
        const done = workouts.find((w) => daysSince(w.finishedAt) === ago);
        const name = done?.name ?? (ago === 0 ? plan?.routine.name : undefined);
        return {
          day: date.toLocaleDateString('id-ID', { weekday: 'short' }),
          label: name?.split(' ')[0],
          today: ago === 0,
        };
      }),
    [workouts, plan]
  );

  const settingsAction = {
    label: 'Pengaturan',
    icon: SlidersHorizontal,
    onClick: () => setActiveTab('settings'),
  };
  const strip = (
    <FloatCard tilt={-2}>
      <WeekStrip days={week} />
    </FloatCard>
  );

  if (activeDraft) {
    const sets = activeDraft.exercises.flatMap((e) => e.sets);
    const done = sets.filter((s) => s.completed).length;
    return (
      <Screen
        sky="langit"
        zone={
          <>
            <Header title={shortName(activeDraft.name)} sub="Sesi sedang berjalan" action={settingsAction} />
            <Hero
              value={
                <>
                  {done} <Unit>dari {sets.length} set</Unit>
                </>
              }
              text="sudah selesai di sesi ini."
            />
            {strip}
          </>
        }
        action={<PrimaryButton onClick={() => setActiveTab('workout')}>Lanjutkan sesi</PrimaryButton>}
      >
        {activeDraft.exercises.length > 0 && (
          <List title="Gerakan di sesi ini">
            {activeDraft.exercises.map((e) => (
              <Row
                key={e.id}
                label={getExerciseById(e.exerciseId)?.name ?? e.exerciseId}
                value={`${e.sets.filter((s) => s.completed).length}/${e.sets.length} set`}
              />
            ))}
          </List>
        )}
      </Screen>
    );
  }

  if (!plan) {
    const count = computeWeeklyCount(workouts);
    return (
      <Screen
        sky="langit"
        zone={
          <>
            <Header title="Latihan bebas" sub={todayLabel} action={settingsAction} />
            <Hero
              value={
                <>
                  {count} <Unit>sesi</Unit>
                </>
              }
              text="minggu ini. Buat jadwal di tab Latihan supaya rencana harianmu muncul di sini."
            />
            {strip}
          </>
        }
        action={<PrimaryButton onClick={startEmptyWorkout}>Mulai latihan bebas</PrimaryButton>}
      />
    );
  }

  const { routine, days } = plan;
  const totalSets = routine.exercises.reduce((n, e) => n + e.targetSets, 0);
  const compared = others.filter((r) => r.days !== null).slice(0, 2);
  const isLongest = days !== null && compared.length > 0 && compared.every((r) => days > (r.days ?? 0));

  return (
    <Screen
      sky="langit"
      zone={
        <>
          <Header title={shortName(routine.name)} sub={todayLabel} action={settingsAction} />
          {days === null ? (
            <Hero
              value={
                <>
                  {routine.exercises.length} <Unit>gerakan</Unit>
                </>
              }
              text={
                <>
                  <b>{shortName(routine.name)}</b> belum pernah kamu kerjakan.
                </>
              }
            />
          ) : (
            <Hero
              value={
                <>
                  {days} <Unit>hari</Unit>
                </>
              }
              text={
                <>
                  sejak <b>{shortName(routine.name)}</b> terakhir.
                  {isLongest &&
                    ` Paling lama dibanding ${compared
                      .map((r) => `${shortName(r.routine.name)} (${r.days}\u00a0hari)`)
                      .join(' dan ')}.`}
                </>
              }
            />
          )}
          {strip}
        </>
      }
      action={
        <PrimaryButton onClick={() => startRoutineWorkout(routine.id)}>
          Mulai {shortName(routine.name)}
        </PrimaryButton>
      }
    >
      <List title="Rencana hari ini" sub={`${totalSets} set, ±${routine.estimatedMinutes} menit`}>
        {routine.exercises.map((e) => (
          <Row
            key={e.id}
            label={getExerciseById(e.exerciseId)?.name ?? e.exerciseId}
            sub={`${e.targetSets} × ${e.targetReps.replace('-', '–')}`}
            value={formatWeight(e.defaultWeightKg, unit)}
          />
        ))}
      </List>
      {others.length > 0 && (
        <List title="Ganti jadwal">
          {others.map((r) => (
            <Row
              key={r.routine.id}
              label={shortName(r.routine.name)}
              sub={r.days === null ? 'belum pernah' : formatDaysAgo(r.days)}
              value={`${r.routine.estimatedMinutes} menit`}
              onClick={() => {
                setPickedId(r.routine.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ))}
        </List>
      )}
    </Screen>
  );
}
