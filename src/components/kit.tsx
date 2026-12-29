'use client';

/* Kit komponen GymKu. Aturan pemakaian ada di DESIGN.md. */

import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, X, type Icon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

export type Sky = 'langit' | 'ungu' | 'toska';

/* Rangka layar: hero di atas (zone), list di bawah (children), tombol utama di area jempol */
export function Screen({
  sky,
  zone,
  action,
  children,
}: {
  sky: Sky;
  zone: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <>
      <div className={`k-sky sky-${sky}`} aria-hidden="true" />
      <div className="k-grid">
        <div className="k-zone animate-float-in">{zone}</div>
        <div className="k-body animate-float-in">{children}</div>
        {action && <div className="k-action">{action}</div>}
      </div>
    </>
  );
}

/* 1. Header */
export function Header({
  title,
  sub,
  action,
}: {
  title: string;
  sub: React.ReactNode;
  action?: { label: string; icon: Icon; onClick: () => void };
}) {
  const ActionIcon = action?.icon;
  return (
    <header className="flex justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-judul text-headline font-semibold tracking-tight break-words">{title}</h1>
        <p className="mt-0.5 text-sub text-[var(--ink-hero)]">{sub}</p>
      </div>
      {action && ActionIcon && (
        <button
          type="button"
          onClick={action.onClick}
          aria-label={action.label}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-hero)] active:opacity-70"
        >
          <ActionIcon size={20} />
        </button>
      )}
    </header>
  );
}

/* 2. Hero angka */
export function Hero({
  value,
  text,
  chart,
}: {
  value: React.ReactNode;
  text: React.ReactNode;
  chart?: React.ReactNode;
}) {
  return (
    <section className="my-auto">
      <div className="font-judul text-display font-bold tracking-tight tabular-nums">{value}</div>
      <p className="mt-1 text-sub text-[var(--ink-hero)] [&_b]:font-semibold [&_b]:text-[var(--text-primary)]">
        {text}
      </p>
      {chart && <div className="mt-3">{chart}</div>}
    </section>
  );
}

export function Unit({ children }: { children: React.ReactNode }) {
  return <span className="font-normal">{children}</span>;
}

/* 3. Baris aksi */
export function PrimaryButton({
  icon: ButtonIcon,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: Icon }) {
  return (
    <button
      type="button"
      {...props}
      className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[18px] bg-[var(--btn)] px-4 text-body font-semibold text-white active:opacity-80"
    >
      {ButtonIcon && <ButtonIcon size={20} />}
      {children}
    </button>
  );
}

export function SecondaryButton({
  tone = 'normal',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'normal' | 'danger' }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'flex min-h-11 items-center justify-center gap-2 rounded-[18px] px-4 text-sub font-semibold active:opacity-70',
        tone === 'danger'
          ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
          : 'bg-[var(--surface-subtle)] text-[var(--text-primary)]',
        className
      )}
    />
  );
}

export function StepperRow({
  items,
}: {
  items: { label: string; step: string; onMinus: () => void; onPlus: () => void }[];
}) {
  const btn =
    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-hero)] active:opacity-70';
  return (
    <div className="flex gap-3">
      {items.map((s) => (
        <div
          key={s.label}
          className="flex h-12 flex-1 items-center justify-between rounded-full bg-[var(--surface-hero)] p-0.5"
        >
          <button type="button" onClick={s.onMinus} aria-label={`Kurangi ${s.label} ${s.step}`} className={btn}>
            <Minus size={20} />
          </button>
          <span className="text-sub">{s.label}</span>
          <button type="button" onClick={s.onPlus} aria-label={`Tambah ${s.label} ${s.step}`} className={btn}>
            <Plus size={20} />
          </button>
        </div>
      ))}
    </div>
  );
}

/* 4. Insight card */
export function Insight({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="rounded-[20px] bg-[var(--accent-soft)] px-4 py-3">
      <p className="text-body font-semibold">{title}</p>
      <div className="mt-0.5 text-sub text-[var(--ink-hero)]">{children}</div>
    </aside>
  );
}

/* 5. Chip filter */
export function Chips<T extends string | number>({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="k-scroll shrink-0" role="group" aria-label={label}>
      {items.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === value}
          onClick={() => onChange(c.id)}
          className={cn(
            'h-11 shrink-0 rounded-full px-4 text-sub',
            c.id === value
              ? 'bg-[var(--text-primary)] font-semibold text-[var(--bg-base)]'
              : 'bg-[var(--surface-subtle)]'
          )}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

/* 6. Baris list */
export function List({
  title,
  sub,
  action,
  children,
}: {
  title: string;
  sub?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-1 flex min-h-6 items-center justify-between gap-3">
        <h2 className="font-judul text-title font-semibold">{title}</h2>
        {action ? (
          <button
            type="button"
            onClick={action.onClick}
            className="-my-2.5 -mr-2 min-h-11 px-2 text-sub font-semibold text-[var(--accent)]"
          >
            {action.label}
          </button>
        ) : (
          sub && <span className="text-sub text-[var(--text-secondary)] tabular-nums">{sub}</span>
        )}
      </div>
      <div className="divide-y divide-[var(--border-subtle)]">{children}</div>
    </section>
  );
}

export function Row({
  label,
  sub,
  below,
  value,
  tag,
  lead,
  status,
  onClick,
  expanded,
}: {
  label: React.ReactNode;
  sub?: React.ReactNode;
  below?: React.ReactNode;
  value?: React.ReactNode;
  tag?: string;
  lead?: React.ReactNode;
  status?: 'aktif' | 'nanti';
  onClick?: () => void;
  expanded?: boolean;
}) {
  const active = status === 'aktif';
  const subClass = cn('text-sub tabular-nums', active ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]');
  const body = (
    <>
      {lead}
      <span className={cn('min-w-0 flex-1', !below && 'flex flex-wrap items-baseline gap-x-2')}>
        <span className="block break-words">{label}</span>
        {sub && <span className={subClass}>{sub}</span>}
        {below && <span className={cn('block', subClass)}>{below}</span>}
      </span>
      <span className="flex shrink-0 items-baseline gap-2">
        {tag && <span className="text-sub font-semibold text-[var(--good)]">{tag}</span>}
        {value !== undefined && (
          <span
            className={cn(
              'tabular-nums',
              status === 'nanti' ? 'text-[var(--text-secondary)]' : 'font-semibold'
            )}
          >
            {value}
          </span>
        )}
      </span>
    </>
  );
  const cls = cn(
    'flex w-full items-center gap-3 py-2 text-left text-body',
    active && 'text-[var(--accent)]'
  );
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-current={active ? 'true' : undefined}
      className={cn(cls, 'min-h-11 active:opacity-70')}
    >
      {body}
    </button>
  ) : (
    <div className={cn(cls, 'min-h-10')}>{body}</div>
  );
}

/* 8. Kartu melayang, miring maksimal 3 derajat */
export function FloatCard({ tilt = 0, children }: { tilt?: number; children: React.ReactNode }) {
  return (
    <div className="k-float mb-2" style={{ transform: `rotate(${Math.max(-3, Math.min(3, tilt))}deg)` }}>
      {children}
    </div>
  );
}

export function WeekStrip({ days }: { days: { day: string; label?: string; today?: boolean }[] }) {
  return (
    <div className="-mx-2 grid grid-cols-7 gap-1 text-center text-sub text-[var(--text-secondary)]">
      {days.map((d) => (
        <div key={d.day} className="min-w-0">
          {d.day}
          <span
            className={cn(
              'mt-1 block truncate rounded-[9px] py-1',
              d.today && d.label
                ? 'bg-[var(--btn)] font-semibold text-white'
                : d.label && 'bg-[var(--surface-subtle)] font-semibold text-[var(--text-primary)]'
            )}
          >
            {d.label ?? '–'}
          </span>
        </div>
      ))}
    </div>
  );
}

/* Sheet untuk pilihan dan aksi lanjutan */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong safe-modal-sheet animate-float-in flex w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-t-[28px] p-5 sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-judul text-title font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)]"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* Chart untuk slot hero. Digambar 1:1 piksel supaya label tetap 12/16. */
export interface ChartPoint {
  label: string;
  value: number;
}

interface ChartProps {
  points: ChartPoint[];
  format: (value: number) => string;
  summary: string;
}

const CHART_H = 168;
const CHART_LEFT = 34;

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function niceStep(raw: number): number {
  if (raw <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 2.5, 5, 10].find((m) => m * pow >= raw - 1e-9) ?? 10) * pow;
}

const axisLabel = (v: number) =>
  v >= 1000
    ? `${(v / 1000).toLocaleString('id-ID')}k`
    : v.toLocaleString('id-ID', { maximumFractionDigits: 1 });

function ChartFrame({
  points,
  format,
  summary,
  min,
  step,
  steps,
  marks,
}: ChartProps & {
  min: number;
  step: number;
  steps: number;
  marks: (geo: { x: (i: number) => number; y: (v: number) => number; slot: number; hover: number | null }) => React.ReactNode;
}) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const n = points.length;
  const slot = (width - CHART_LEFT) / n;
  const max = min + step * steps;
  const x = (i: number) => CHART_LEFT + slot * (i + 0.5);
  const y = (v: number) => CHART_H - 30 - ((v - min) / (max - min)) * (CHART_H - 54);
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left - CHART_LEFT;
    setHover(Math.max(0, Math.min(n - 1, Math.floor(px / slot))));
  };
  const labelled = (hover !== null ? [hover] : [...new Set([0, n - 1])]).filter(
    (i) => points[i] && points[i].value > 0
  );

  return (
    <div ref={ref} style={{ height: CHART_H }}>
      {width > 0 && n > 0 && (
        <svg
          width={width}
          height={CHART_H}
          role="img"
          aria-label={summary}
          className="block touch-pan-y"
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setHover(null)}
        >
          {Array.from({ length: steps + 1 }, (_, i) => min + step * i).map((v) => (
            <g key={v}>
              <line x1={CHART_LEFT} x2={width} y1={y(v)} y2={y(v)} stroke="var(--grid-line)" />
              <text x={0} y={y(v) + 4} className="fill-[var(--ink-hero)] text-caption tabular-nums">
                {axisLabel(v)}
              </text>
            </g>
          ))}
          {marks({ x, y, slot, hover })}
          {points.map((p, i) => (
            <text
              key={i}
              x={x(i)}
              y={CHART_H - 6}
              textAnchor="middle"
              className="fill-[var(--ink-hero)] text-caption tabular-nums"
            >
              {p.label}
            </text>
          ))}
          {labelled.map((i) => (
            <text
              key={i}
              x={x(i)}
              y={y(points[i].value) - 8}
              textAnchor="middle"
              className="fill-[var(--text-primary)] text-caption font-semibold tabular-nums"
            >
              {format(points[i].value)}
            </text>
          ))}
        </svg>
      )}
    </div>
  );
}

/* 1 warna, muda ke tua: makin baru makin tua. Batang selalu mulai dari 0. */
export function BarChart(props: ChartProps) {
  const { points } = props;
  const n = points.length;
  const step = niceStep(Math.max(...points.map((p) => p.value), 0) / 4);
  return (
    <ChartFrame
      {...props}
      min={0}
      step={step}
      steps={4}
      marks={({ x, y, slot }) => {
        const w = Math.min(32, Math.max(10, slot - 12));
        return points.map((p, i) => {
          if (p.value <= 0) return null;
          const top = Math.min(y(p.value), y(0) - 4);
          const tone = n === 1 ? 6 : 1 + Math.round((i / (n - 1)) * 5);
          return (
            <path
              key={i}
              d={`M${x(i) - w / 2} ${y(0)}V${top + 4}q0-4 4-4h${w - 8}q4 0 4 4V${y(0)}z`}
              fill={`var(--bar-${tone})`}
            />
          );
        });
      }}
    />
  );
}

/* Untuk nilai yang berubah tipis, misalnya berat badan */
export function LineChart(props: ChartProps) {
  const { points } = props;
  const values = points.map((p) => p.value);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const step = niceStep(Math.max(hi - lo, 1) / 2);
  const min = Math.max(0, Math.floor(lo / step) * step - step);
  const steps = Math.max(2, Math.ceil((hi - min) / step - 1e-9));
  return (
    <ChartFrame
      {...props}
      min={min}
      step={step}
      steps={steps}
      marks={({ x, y, hover }) => (
        <>
          <polyline
            points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {points.map((p, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(p.value)}
              r={i === (hover ?? points.length - 1) ? 6 : 4}
              fill="var(--text-primary)"
              stroke="var(--bg-base)"
              strokeWidth="2"
            />
          ))}
        </>
      )}
    />
  );
}
