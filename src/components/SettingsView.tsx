'use client';

import React, { useRef, useState } from 'react';
import { DownloadSimple, X } from '@phosphor-icons/react';
import { useGym } from './GymContext';
import { exportGymKuJSON, ImportSummary, parseImportJSON } from '@/lib/storage';
import { ThemeMode } from '@/lib/types';
import { cn, formatClock, playTimerBeep } from '@/lib/utils';
import { Header, Hero, Insight, List, PrimaryButton, Row, Screen, SecondaryButton, Sheet, Unit } from './kit';

export function SettingsView() {
  const {
    data,
    updateSettings,
    importData,
    resetToDemo,
    clearAllData,
    pushToast,
    setActiveTab,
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

  const { settings } = data;
  const counts = `${data.routines.length} jadwal, ${data.customExercises.length} gerakan sendiri, dan ${data.bodyMetrics.length} catatan tubuh`;

  return (
    <>
      <Screen
        sky="langit"
        zone={
          <>
            <Header
              title="Pengaturan"
              sub="Tampilan, timer, dan data"
              action={{ label: 'Kembali ke Beranda', icon: X, onClick: () => setActiveTab('home') }}
            />
            <Hero
              value={
                <>
                  {data.workouts.length} <Unit>sesi</Unit>
                </>
              }
              text={`tersimpan di browser ini, bersama ${counts}. Unduh backup untuk pindah ke HP atau PC lain.`}
            />
            <Insight title="Pasang GymKu di layar utama">
              iPhone (Safari): Share, lalu Add to Home Screen. Android (Chrome): menu titik tiga, lalu Install app.
            </Insight>
          </>
        }
        action={
          <PrimaryButton
            icon={DownloadSimple}
            onClick={() => {
              exportGymKuJSON(data);
              pushToast({ title: 'File backup JSON diunduh!', tone: 'success' });
            }}
          >
            Unduh backup
          </PrimaryButton>
        }
      >
        <List title="Tampilan">
          <Choice
            label="Tema"
            value={settings.theme}
            options={[
              { id: 'system', label: 'Sistem' },
              { id: 'light', label: 'Terang' },
              { id: 'dark', label: 'Gelap' },
            ]}
            onChange={(theme: ThemeMode) => updateSettings({ theme })}
          />
          <Choice
            label="Satuan beban"
            value={settings.unit}
            options={[
              { id: 'kg', label: 'kg' },
              { id: 'lbs', label: 'lbs' },
            ]}
            onChange={(unit) => updateSettings({ unit })}
          />
          <Choice
            label="Intensitas"
            value={settings.effortMode}
            options={[
              { id: 'rpe', label: 'RPE' },
              { id: 'rir', label: 'RIR' },
            ]}
            onChange={(effortMode) => updateSettings({ effortMode })}
          />
          <Toggle
            label={`Catat ${settings.effortMode.toUpperCase()} tiap set`}
            checked={settings.showEffortColumn}
            onChange={(showEffortColumn) => updateSettings({ showEffortColumn })}
          />
        </List>

        <List title="Timer istirahat">
          <Choice
            label="Durasi"
            value={settings.defaultRestSeconds}
            options={[45, 60, 90, 120, 180].map((s) => ({ id: s, label: formatClock(s) }))}
            onChange={(defaultRestSeconds) => updateSettings({ defaultRestSeconds })}
          />
          <Toggle
            label="Mulai otomatis setelah set selesai"
            checked={settings.autoStartRestTimer}
            onChange={(autoStartRestTimer) => updateSettings({ autoStartRestTimer })}
          />
          <Toggle
            label="Suara"
            checked={settings.soundEnabled}
            onChange={(soundEnabled) => {
              updateSettings({ soundEnabled });
              if (soundEnabled) playTimerBeep();
            }}
          />
          <Toggle
            label="Getar"
            checked={settings.vibrationEnabled}
            onChange={(vibrationEnabled) => updateSettings({ vibrationEnabled })}
          />
          <Toggle label="Notifikasi" checked={settings.notificationsEnabled} onChange={handleNotificationToggle} />
        </List>

        <div>
          <List title="Data">
            <Row label="Impor backup" value="Pilih file" onClick={() => fileInputRef.current?.click()} />
            <Row
              label="Muat data contoh"
              below="Mengganti data saat ini"
              onClick={() => {
                if (window.confirm('Muat ulang data contoh? Ini akan mengganti data saat ini.')) {
                  resetToDemo();
                }
              }}
            />
          </List>
          <SecondaryButton
            tone="danger"
            className="mt-2 w-full"
            onClick={() => {
              if (window.confirm('Kosongkan SEMUA data latihan & riwayat? Pastikan sudah backup JSON.')) {
                clearAllData();
              }
            }}
          >
            Kosongkan semua data
          </SecondaryButton>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </Screen>

      {importPreview && (
        <Sheet title="Impor backup" onClose={() => setImportPreview(null)}>
          <p className="text-body text-[var(--text-secondary)]">File valid. Isinya:</p>
          <div className="divide-y divide-[var(--border-subtle)]">
            <Row label="Sesi latihan" value={importPreview.workoutsCount} />
            <Row label="Jadwal" value={importPreview.routinesCount} />
            <Row label="Gerakan sendiri" value={importPreview.customExercisesCount} />
            <Row label="Catatan tubuh" value={importPreview.bodyMetricsCount} />
          </div>
          <PrimaryButton
            onClick={() => {
              importData(importPreview.data, 'merge');
              setImportPreview(null);
            }}
          >
            Gabungkan dengan data saat ini
          </PrimaryButton>
          <SecondaryButton
            tone="danger"
            onClick={() => {
              importData(importPreview.data, 'replace');
              setImportPreview(null);
            }}
          >
            Ganti semua data
          </SecondaryButton>
        </Sheet>
      )}
    </>
  );
}

function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center justify-between gap-x-3 py-1 text-body"
    >
      <span>{label}</span>
      <div className="-mr-2 flex">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
            className={cn(
              'min-h-11 min-w-11 rounded-full px-3 text-sub tabular-nums',
              o.id === value ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]' : 'text-[var(--text-secondary)]'
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-12 items-center justify-between gap-3 text-body">
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 accent-[var(--btn)]"
      />
    </label>
  );
}
