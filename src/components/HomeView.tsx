'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  Moon,
  Play,
  Plus,
  Scale,
  Sun,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { useGym } from './GymContext';
import {
  computeStreak,
  computeWeeklyCount,
  formatDateShort,
  formatDuration,
  formatVolume,
  formatWeight,
  kgToDisplay,
} from '@/lib/utils';

export function HomeView() {
  const {
    data,
    setActiveTab,
    startEmptyWorkout,
    startRoutineWorkout,
    updateSettings,
  } = useGym();

  const unit = data.settings.unit;
  const weeklyCount = useMemo(() => computeWeeklyCount(data.workouts), [data.workouts]);
  const streak = useMemo(() => computeStreak(data.workouts), [data.workouts]);

  const totalPRs = useMemo(
    () => data.workouts.reduce((acc, w) => acc + (w.prCount || 0), 0),
    [data.workouts]
  );

  const [nowTs] = useState(() => Date.now());

  const recentVolumeKg = useMemo(() => {
    const cutoff = nowTs - 30 * 24 * 3600 * 1000;
    return data.workouts
      .filter((w) => new Date(w.finishedAt).getTime() >= cutoff)
      .reduce((acc, w) => acc + w.totalVolumeKg, 0);
  }, [data.workouts, nowTs]);

  const latestBodyWeight = useMemo(() => {
    const withWeight = data.bodyMetrics.filter((b) => typeof b.weightKg === 'number');
    return withWeight[withWeight.length - 1];
  }, [data.bodyMetrics]);

  // Last 7 days volume chart
  const weeklyChart = useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const label = d.toLocaleDateString('id-ID', { weekday: 'short' }).replace('.', '');
      const volKg = data.workouts
        .filter((w) => {
          const wd = new Date(w.finishedAt);
          return `${wd.getFullYear()}-${wd.getMonth()}-${wd.getDate()}` === key;
        })
        .reduce((acc, w) => acc + w.totalVolumeKg, 0);
      days.push({
        name: label,
        volume: Math.round(unit === 'lbs' ? volKg * 2.20462 : volKg),
      });
    }
    return days;
  }, [data.workouts, unit]);

  const isDark =
    data.settings.theme === 'dark' ||
    (data.settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat Pagi';
    if (h < 15) return 'Selamat Siang';
    if (h < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  }, []);

  return (
    <div className="animate-float-in space-y-5">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-md">
              <Dumbbell className="h-4.5 w-4.5" />
            </span>
            <span className="text-sm font-bold tracking-tight text-[var(--accent)]">GymKu</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {greeting} 👋
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Siap cetak progres baru hari ini?
          </p>
        </div>

        <button
          type="button"
          onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
          className="glass-card flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-primary)] transition hover:scale-105 active:scale-95"
          aria-label="Ganti tema gelap/terang"
        >
          {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-indigo-500" />}
        </button>
      </div>

      {/* Active workout banner or Hero Quick Start */}
      {data.activeDraft ? (
        <button
          type="button"
          onClick={() => setActiveTab('workout')}
          className="w-full overflow-hidden rounded-[28px] bg-gradient-to-r from-emerald-500 to-teal-600 p-5 text-left text-white shadow-xl transition hover:brightness-105 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                Sesi Sedang Berjalan
              </div>
              <h2 className="mt-2 text-xl font-bold">{data.activeDraft.name}</h2>
              <p className="text-xs text-white/85">
                {data.activeDraft.exercises.length} gerakan • Ketuk untuk melanjutkan
              </p>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/25 backdrop-blur-md">
              <ChevronRight className="h-6 w-6" />
            </span>
          </div>
        </button>
      ) : (
        <div className="glass-card relative overflow-hidden rounded-[28px] p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                <Activity className="h-3 w-3" /> Siap Latihan
              </span>
              <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                Catat set, reps & beban dengan cepat
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Rest timer otomatis, deteksi PR, dan ilustrasi gerakan langsung tersedia offline.
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={startEmptyWorkout}
                className="flex items-center gap-1.5 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" /> Mulai Bebas
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('workout')}
                className="rounded-2xl bg-black/5 px-4 py-3 text-sm font-semibold hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
              >
                Jadwal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="glass-card rounded-[24px] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Minggu Ini</span>
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{weeklyCount}</div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            {streak > 0 ? `${streak} hari beruntun` : 'Mulai streakmu'}
          </div>
        </div>

        <div className="glass-card rounded-[24px] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Volume 30H</span>
            <TrendingUp className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{formatVolume(recentVolumeKg, unit)}</div>
          <div className="text-[11px] text-[var(--text-secondary)]">{data.workouts.length} total sesi</div>
        </div>

        <div className="glass-card rounded-[24px] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Personal Record</span>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{totalPRs}</div>
          <div className="text-[11px] text-[var(--text-secondary)]">rekor tercatat</div>
        </div>

        <div className="glass-card rounded-[24px] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Berat Badan</span>
            <Scale className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">
            {latestBodyWeight?.weightKg
              ? formatWeight(latestBodyWeight.weightKg, unit)
              : '—'}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            {latestBodyWeight?.date ? formatDateShort(latestBodyWeight.date) : 'Belum ada data'}
          </div>
        </div>
      </div>

      {/* Weekly Chart + Quick Routines */}
      <div className="grid gap-4 lg:grid-cols-5">
        {/* Chart */}
        <div className="glass-card rounded-[26px] p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold">Volume 7 Hari Terakhir</h3>
              <p className="text-xs text-[var(--text-muted)]">Total beban × repetisi ({unit})</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Detail Progres
            </button>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChart} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                />
                <Tooltip
                  cursor={{ fill: 'var(--accent-soft)', radius: 8 }}
                  contentStyle={{
                    backgroundColor: 'var(--surface-glass-strong)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: '14px',
                    fontSize: '12px',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(value) => [`${Number(value ?? 0).toLocaleString('id-ID')} ${unit}`, 'Volume']}
                />
                <Bar dataKey="volume" fill="var(--accent)" radius={[10, 10, 4, 4]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Start Routines */}
        <div className="glass-card rounded-[26px] p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold">Jadwal Cepat</h3>
            <button
              type="button"
              onClick={() => setActiveTab('workout')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Kelola
            </button>
          </div>
          <div className="space-y-2">
            {data.routines.slice(0, 3).map((rt) => (
              <div
                key={rt.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface-subtle)] p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: rt.color }}
                    />
                    <span className="truncate text-sm font-semibold">{rt.name}</span>
                  </div>
                  <div className="mt-0.5 pl-4.5 text-[11px] text-[var(--text-muted)]">
                    {rt.exercises.length} gerakan • ±{rt.estimatedMinutes} mnt
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => startRoutineWorkout(rt.id)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition hover:scale-105 active:scale-95"
                  style={{ backgroundColor: rt.color }}
                  aria-label={`Mulai ${rt.name}`}
                >
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                </button>
              </div>
            ))}
            {data.routines.length === 0 && (
              <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                Belum ada jadwal. Buat di tab Latihan.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="glass-card rounded-[26px] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold">Riwayat Sesi Terbaru</h3>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className="text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            Lihat Semua
          </button>
        </div>

        {data.workouts.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--text-muted)]">
            Belum ada riwayat latihan. Ayo mulai sesi pertamamu!
          </p>
        ) : (
          <div className="space-y-2.5">
            {data.workouts.slice(0, 3).map((w) => (
              <div
                key={w.id}
                onClick={() => setActiveTab('progress')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('progress')}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-[var(--surface-subtle)] p-3.5 transition hover:brightness-95 dark:hover:brightness-110"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">{w.name}</span>
                    {w.prCount > 0 && (
                      <span className="shrink-0 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                        {w.prCount} PR
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--text-muted)]">
                    <span>{formatDateShort(w.finishedAt)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {formatDuration(w.durationSeconds)}
                    </span>
                    <span>{w.totalSets} set</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-bold">
                    {formatVolume(w.totalVolumeKg, unit)}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    {kgToDisplay(w.totalVolumeKg, unit).toLocaleString('id-ID')} {unit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
