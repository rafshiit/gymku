'use client';

import React, { useRef, useState } from 'react';
import {
  Bell,
  Download,
  Monitor,
  Moon,
  RotateCcw,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Volume2,
  Vibrate,
} from 'lucide-react';
import { useGym } from './GymContext';
import { exportGymKuJSON, ImportSummary, parseImportJSON } from '@/lib/storage';
import { ThemeMode } from '@/lib/types';
import { playTimerBeep } from '@/lib/utils';

export function SettingsView() {
  const {
    data,
    updateSettings,
    importData,
    resetToDemo,
    clearAllData,
    pushToast,
  } = useGym();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<ImportSummary | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const summary = parseImportJSON(text);
      setImportPreview(summary);
    } catch (err) {
      pushToast({
        title: 'Gagal membaca JSON',
        subtitle: err instanceof Error ? err.message : 'File tidak valid',
        tone: 'warning',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleNotificationToggle = async () => {
    if (!('Notification' in window)) {
      pushToast({ title: 'Browser tidak mendukung notifikasi', tone: 'warning' });
      return;
    }
    if (data.settings.notificationsEnabled) {
      updateSettings({ notificationsEnabled: false });
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      updateSettings({ notificationsEnabled: true });
      pushToast({ title: 'Notifikasi rest timer aktif!', tone: 'success' });
    } else {
      pushToast({ title: 'Izin notifikasi ditolak browser', tone: 'warning' });
    }
  };

  return (
    <div className="animate-float-in mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Pengaturan</h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Sesuaikan tampilan, satuan beban, timer, serta backup JSON untuk sinkron PC & HP.
        </p>
      </div>

      {/* Appearance & Units */}
      <div className="glass-card rounded-[26px] p-5 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[var(--text-muted)]">
          Tampilan & Satuan
        </h2>

        <div>
          <span className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">Tema</span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'system', label: 'Sistem', icon: Monitor },
                { id: 'light', label: 'Terang', icon: Sun },
                { id: 'dark', label: 'Gelap', icon: Moon },
              ] as { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
            ).map((opt) => {
              const Icon = opt.icon;
              const active = data.settings.theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSettings({ theme: opt.id })}
                  className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--accent)] text-white shadow-md'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:brightness-95'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Satuan Beban
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--surface-subtle)] p-1">
              {(['kg', 'lbs'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => updateSettings({ unit: u })}
                  className={`rounded-xl py-2 text-xs font-bold uppercase transition ${
                    data.settings.unit === u
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-white/20 dark:text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Indikator Intensitas
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--surface-subtle)] p-1">
              {(['rpe', 'rir'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateSettings({ effortMode: m })}
                  className={`rounded-xl py-2 text-xs font-bold uppercase transition ${
                    data.settings.effortMode === m
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-white/20 dark:text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-subtle)] p-3.5">
          <div>
            <div className="text-sm font-semibold">Tampilkan kolom {data.settings.effortMode.toUpperCase()}</div>
            <div className="text-[11px] text-[var(--text-muted)]">Catat tingkat kesulitan tiap set</div>
          </div>
          <input
            type="checkbox"
            checked={data.settings.showEffortColumn}
            onChange={(e) => updateSettings({ showEffortColumn: e.target.checked })}
            className="h-5 w-5 accent-[var(--accent)]"
          />
        </label>
      </div>

      {/* Rest Timer Settings */}
      <div className="glass-card rounded-[26px] p-5 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[var(--text-muted)]">
          Timer Istirahat
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--surface-subtle)] p-3.5">
          <span className="text-sm font-semibold">Durasi Default</span>
          <div className="flex gap-1.5">
            {[45, 60, 90, 120, 180].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => updateSettings({ defaultRestSeconds: s })}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  data.settings.defaultRestSeconds === s
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-black/5 text-[var(--text-secondary)] dark:bg-white/10'
                }`}
              >
                {s >= 60 ? `${s / 60}m` : `${s}d`}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-subtle)] p-3.5">
          <div>
            <div className="text-sm font-semibold">Mulai otomatis saat set dicentang</div>
            <div className="text-[11px] text-[var(--text-muted)]">Countdown langsung jalan</div>
          </div>
          <input
            type="checkbox"
            checked={data.settings.autoStartRestTimer}
            onChange={(e) => updateSettings({ autoStartRestTimer: e.target.checked })}
            className="h-5 w-5 accent-[var(--accent)]"
          />
        </label>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !data.settings.soundEnabled;
              updateSettings({ soundEnabled: next });
              if (next) playTimerBeep();
            }}
            className={`flex flex-col items-center gap-1.5 rounded-2xl p-3 text-xs font-semibold transition ${
              data.settings.soundEnabled
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
            }`}
          >
            <Volume2 className="h-4.5 w-4.5" />
            Suara
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ vibrationEnabled: !data.settings.vibrationEnabled })}
            className={`flex flex-col items-center gap-1.5 rounded-2xl p-3 text-xs font-semibold transition ${
              data.settings.vibrationEnabled
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
            }`}
          >
            <Vibrate className="h-4.5 w-4.5" />
            Getar
          </button>

          <button
            type="button"
            onClick={handleNotificationToggle}
            className={`flex flex-col items-center gap-1.5 rounded-2xl p-3 text-xs font-semibold transition ${
              data.settings.notificationsEnabled
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
            }`}
          >
            <Bell className="h-4.5 w-4.5" />
            Notifikasi
          </button>
        </div>
      </div>

      {/* Backup Export / Import JSON */}
      <div className="glass-card rounded-[26px] p-5 space-y-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-[var(--text-muted)]">
            Backup & Pindah Data (JSON)
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Semua data tersimpan lokal di browser ini ({data.workouts.length} sesi, {data.routines.length} jadwal, {data.customExercises.length} latihan custom, {data.bodyMetrics.length} metrik tubuh). Export ke JSON untuk dipindah ke HP atau PC lain.
          </p>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              exportGymKuJSON(data);
              pushToast({ title: 'File backup JSON diunduh!', tone: 'success' });
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            <Download className="h-4 w-4" /> Export Backup JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-2xl bg-black/5 py-3 text-sm font-semibold transition hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
          >
            <Upload className="h-4 w-4" /> Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Muat ulang data contoh? Ini akan mengganti data saat ini.')) {
                resetToDemo();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-black/5 px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-black/10 dark:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Muat Data Contoh
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Kosongkan SEMUA data latihan & riwayat? Pastikan sudah backup JSON.')) {
                clearAllData();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/25"
          >
            <Trash2 className="h-3.5 w-3.5" /> Kosongkan Semua Data
          </button>
        </div>
      </div>

      {/* PWA Install Tip */}
      <div className="glass-card flex items-start gap-3 rounded-[26px] p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500">
          <Smartphone className="h-5 w-5" />
        </div>
        <div className="text-xs text-[var(--text-secondary)]">
          <strong className="text-[var(--text-primary)]">Install ke Layar Utama HP (PWA):</strong>
          <p className="mt-0.5 leading-relaxed">
            Di <strong>iPhone (Safari)</strong>: ketuk ikon <em>Share</em> → <em>Add to Home Screen</em>. Di <strong>Android (Chrome)</strong>: ketuk menu titik tiga → <em>Install app</em> / <em>Tambahkan ke layar utama</em>.
          </p>
        </div>
      </div>

      {/* Import Preview Modal */}
      {importPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setImportPreview(null)}
        >
          <div
            className="glass-strong animate-float-in w-full max-w-md rounded-[28px] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold">Pratinjau Import JSON</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              File backup valid! Pilih cara mengimpor data:
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[var(--surface-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">Sesi Latihan</div>
                <div className="text-base font-bold">{importPreview.workoutsCount}</div>
              </div>
              <div className="rounded-xl bg-[var(--surface-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">Jadwal</div>
                <div className="text-base font-bold">{importPreview.routinesCount}</div>
              </div>
              <div className="rounded-xl bg-[var(--surface-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">Latihan Custom</div>
                <div className="text-base font-bold">{importPreview.customExercisesCount}</div>
              </div>
              <div className="rounded-xl bg-[var(--surface-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">Metrik Tubuh</div>
                <div className="text-base font-bold">{importPreview.bodyMetricsCount}</div>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  importData(importPreview.data, 'merge');
                  setImportPreview(null);
                }}
                className="w-full rounded-2xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-white"
              >
                Gabungkan dengan Data Saat Ini
              </button>
              <button
                type="button"
                onClick={() => {
                  importData(importPreview.data, 'replace');
                  setImportPreview(null);
                }}
                className="w-full rounded-2xl bg-amber-500/20 py-2.5 text-sm font-semibold text-amber-700 dark:text-amber-300"
              >
                Ganti Semua Data
              </button>
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="w-full rounded-2xl bg-black/5 py-2 text-xs font-semibold dark:bg-white/10"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
