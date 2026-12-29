'use client';

import React, { useMemo, useState } from 'react';
import { Calculator, X } from '@phosphor-icons/react';
import { useGym } from './GymContext';
import { displayToKg, kgToDisplay } from '@/lib/utils';

const PLATES_KG = [
  { weight: 25, color: '#ef4444', height: 92 },
  { weight: 20, color: '#3b82f6', height: 88 },
  { weight: 15, color: '#eab308', height: 78 },
  { weight: 10, color: '#22c55e', height: 68 },
  { weight: 5, color: '#e2e8f0', height: 54 },
  { weight: 2.5, color: '#334155', height: 44 },
  { weight: 1.25, color: '#94a3b8', height: 36 },
];

const PLATES_LBS = [
  { weight: 45, color: '#3b82f6', height: 90 },
  { weight: 35, color: '#eab308', height: 82 },
  { weight: 25, color: '#22c55e', height: 74 },
  { weight: 10, color: '#e2e8f0', height: 60 },
  { weight: 5, color: '#334155', height: 48 },
  { weight: 2.5, color: '#94a3b8', height: 38 },
];

export function PlateCalculatorModal() {
  const { showPlateCalc, setShowPlateCalc, plateCalcInitialKg, data, updateSettings } = useGym();
  if (!showPlateCalc) return null;

  return (
    <PlateCalculatorInner
      key={`${plateCalcInitialKg ?? 0}-${data.settings.unit}`}
      initialKg={plateCalcInitialKg}
      unit={data.settings.unit}
      defaultBarKg={data.settings.barWeightKg || 20}
      onUpdateBarKg={(kg) => updateSettings({ barWeightKg: kg })}
      onClose={() => setShowPlateCalc(false)}
    />
  );
}

interface PlateCalculatorInnerProps {
  initialKg?: number;
  unit: 'kg' | 'lbs';
  defaultBarKg: number;
  onUpdateBarKg: (kg: number) => void;
  onClose: () => void;
}

function PlateCalculatorInner({
  initialKg,
  unit,
  defaultBarKg,
  onUpdateBarKg,
  onClose,
}: PlateCalculatorInnerProps) {
  const [targetInput, setTargetInput] = useState(() =>
    initialKg && initialKg > 0
      ? String(kgToDisplay(initialKg, unit))
      : unit === 'lbs'
        ? '135'
        : '60'
  );
  const [barInput, setBarInput] = useState(() =>
    unit === 'lbs' ? '45' : String(defaultBarKg)
  );

  const result = useMemo(() => {
    const target = parseFloat(targetInput) || 0;
    const bar = parseFloat(barInput) || 0;
    if (target <= bar) {
      return { perSide: [], remainder: 0, totalAchieved: bar };
    }
    let remainingPerSide = (target - bar) / 2;
    const platesDef = unit === 'lbs' ? PLATES_LBS : PLATES_KG;
    const perSide: { weight: number; color: string; height: number; count: number }[] = [];

    for (const p of platesDef) {
      const count = Math.floor((remainingPerSide + 1e-6) / p.weight);
      if (count > 0) {
        perSide.push({ ...p, count });
        remainingPerSide -= count * p.weight;
      }
    }
    const perSideSum = perSide.reduce((acc, p) => acc + p.weight * p.count, 0);
    return {
      perSide,
      remainder: Math.round(remainingPerSide * 100) / 100,
      totalAchieved: bar + perSideSum * 2,
    };
  }, [targetInput, barInput, unit]);

  const flatPlates = result.perSide.flatMap((p) =>
    Array.from({ length: p.count }).map(() => p)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass-strong safe-modal-sheet animate-float-in w-full max-w-md overflow-y-auto rounded-t-[28px] p-5 sm:rounded-[28px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Calculator className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-judul text-title font-semibold leading-tight">Kalkulator Plate Barbel</h2>
              <p className="text-sub text-[var(--text-muted)]">Hitung beban per sisi barbel ({unit})</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-black/5 text-[var(--text-secondary)] hover:bg-black/10 dark:bg-white/10"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sub text-[var(--text-secondary)]">
              Target Total ({unit})
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="2.5"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="glass-input w-full rounded-2xl px-3.5 py-2.5 tabular-nums font-judul text-title font-semibold"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sub text-[var(--text-secondary)]">
              Berat Barbel ({unit})
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="1"
              value={barInput}
              onChange={(e) => {
                setBarInput(e.target.value);
                const val = parseFloat(e.target.value);
                if (val > 0) {
                  onUpdateBarKg(unit === 'lbs' ? displayToKg(val, 'lbs') : val);
                }
              }}
              className="glass-input w-full rounded-2xl px-3.5 py-2.5 tabular-nums font-judul text-title font-semibold"
            />
          </label>
        </div>

        {/* Quick bar presets */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {(unit === 'lbs' ? [45, 35, 25] : [20, 15, 10]).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBarInput(String(b))}
              className={`min-h-11 rounded-full px-3 text-sub font-semibold transition ${
                Number(barInput) === b
                  ? 'bg-[var(--btn)] text-white'
                  : 'bg-black/5 text-[var(--text-secondary)] dark:bg-white/10'
              }`}
            >
              Bar {b} {unit}
            </button>
          ))}
        </div>

        {/* Visual Barbell Side */}
        <div className="mt-5 flex h-32 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[var(--surface-subtle)] px-4">
          <div className="relative flex w-full items-center">
            {/* Shaft */}
            <div className="h-3.5 w-16 shrink-0 rounded-l-full bg-gradient-to-b from-slate-300 to-slate-500 dark:from-slate-400 dark:to-slate-600" />
            {/* Collar */}
            <div className="h-7 w-3 shrink-0 rounded-sm bg-slate-500 dark:bg-slate-300" />
            {/* Plates */}
            <div className="flex items-center gap-1 px-0.5">
              {flatPlates.length === 0 ? (
                <span className="ml-3 text-sub text-[var(--text-muted)]">Bar kosong saja</span>
              ) : (
                flatPlates.slice(0, 10).map((p, i) => (
                  <div
                    key={i}
                    className="flex w-5 items-center justify-center rounded-[5px] border border-black/15"
                    style={{
                      height: `${p.height}px`,
                      backgroundColor: p.color,
                    }}
                    title={`${p.weight} ${unit}`}
                  >
                    <span
                      className="text-caption font-semibold -rotate-90 whitespace-nowrap"
                      style={{
                        color: p.color === '#e2e8f0' || p.color === '#eab308' ? '#0f172a' : '#fff',
                      }}
                    >
                      {p.weight.toLocaleString('id-ID')}
                    </span>
                  </div>
                ))
              )}
            </div>
            {/* Sleeve end */}
            <div className="h-3.5 flex-1 min-w-[20px] rounded-r-full bg-gradient-to-b from-slate-300 to-slate-500 dark:from-slate-400 dark:to-slate-600" />
          </div>
        </div>

        {/* Breakdown list */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-sub font-semibold text-[var(--text-secondary)]">
            <span>Per sisi barbel:</span>
            <span>Total tercapai: {result.totalAchieved.toLocaleString('id-ID')} {unit}</span>
          </div>
          {result.perSide.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {result.perSide.map((p) => (
                <span
                  key={p.weight}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1 text-sub font-semibold dark:bg-white/10"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/10"
                    style={{ backgroundColor: p.color }}
                  />
                  {p.count} × {p.weight.toLocaleString('id-ID')} {unit}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sub text-[var(--text-muted)]">Masukkan target lebih besar dari berat barbel.</p>
          )}
          {result.remainder > 0 && (
            <p className="pt-1 text-sub text-amber-600 dark:text-amber-400">
              Sisa tidak tercapai: {result.remainder.toLocaleString('id-ID')} {unit} per sisi (total selisih {(result.remainder * 2).toLocaleString('id-ID')} {unit}).
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
