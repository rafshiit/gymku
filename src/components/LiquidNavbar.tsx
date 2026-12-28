'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Dumbbell,
  Home,
  Settings,
} from 'lucide-react';
import { NavTab } from '@/lib/types';
import { cn, triggerHaptic } from '@/lib/utils';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'workout', label: 'Latihan', icon: Dumbbell },
  { id: 'catalog', label: 'Katalog', icon: BookOpen },
  { id: 'progress', label: 'Progres', icon: BarChart3 },
  { id: 'settings', label: 'Atur', icon: Settings },
];

interface LiquidNavbarProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
  hasActiveWorkout?: boolean;
}

export function LiquidNavbar({
  activeTab,
  onChange,
  hasActiveWorkout = false,
}: LiquidNavbarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const pointerStartXRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const didMoveRef = useRef(false);

  const activeIndex = Math.max(0, NAV_ITEMS.findIndex((i) => i.id === activeTab));

  const [isDragging, setIsDragging] = useState(false);
  const [dragIndexFloat, setDragIndexFloat] = useState(activeIndex);
  const [stretch, setStretch] = useState(0); // horizontal squash-stretch factor
  const [trackWidth, setTrackWidth] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(activeIndex);
  const [isAnimatingSnap, setIsAnimatingSnap] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setTrackWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const count = NAV_ITEMS.length;
  const slotWidth = trackWidth > 0 ? trackWidth / count : 0;

  const clientXToFloatIndex = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return activeIndex;
      const rect = el.getBoundingClientRect();
      const rel = clientX - rect.left;
      const raw = rel / (rect.width / count) - 0.5;
      // Rubber-band slightly outside bounds for liquid feel
      if (raw < 0) return raw * 0.22;
      if (raw > count - 1) return count - 1 + (raw - (count - 1)) * 0.22;
      return raw;
    },
    [activeIndex, count]
  );

  const triggerLiquidPulse = useCallback(() => {
    setStretch(0.14);
    setIsAnimatingSnap(true);
    window.setTimeout(() => setStretch(0), 160);
    window.setTimeout(() => setIsAnimatingSnap(false), 460);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    didMoveRef.current = false;
    pointerStartXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    setIsDragging(true);
    setIsAnimatingSnap(false);

    const floatIdx = clientXToFloatIndex(e.clientX);
    const clamped = Math.max(0, Math.min(count - 1, Math.round(floatIdx)));
    setDragIndexFloat(floatIdx);
    setHoveredIndex(clamped);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dxFromStart = Math.abs(e.clientX - pointerStartXRef.current);
    if (dxFromStart > 5) {
      didMoveRef.current = true;
    }

    const now = performance.now();
    const dt = Math.max(8, now - lastTimeRef.current);
    const vx = (e.clientX - lastXRef.current) / dt; // px/ms
    lastXRef.current = e.clientX;
    lastTimeRef.current = now;

    // Velocity-based liquid squash & stretch
    const velStretch = Math.min(0.26, Math.abs(vx) * 0.16);
    setStretch(velStretch);

    const floatIdx = clientXToFloatIndex(e.clientX);
    setDragIndexFloat(floatIdx);

    const nearest = Math.max(0, Math.min(count - 1, Math.round(floatIdx)));
    if (nearest !== hoveredIndex) {
      setHoveredIndex(nearest);
      triggerHaptic(8);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const floatIdx = clientXToFloatIndex(e.clientX);
    const targetIdx = Math.max(0, Math.min(count - 1, Math.round(floatIdx)));
    const targetTab = NAV_ITEMS[targetIdx].id;

    setIsDragging(false);
    setStretch(0);
    setDragIndexFloat(targetIdx);
    setHoveredIndex(targetIdx);
    setIsAnimatingSnap(true);
    window.setTimeout(() => setIsAnimatingSnap(false), 480);

    if (targetTab !== activeTab) {
      onChange(targetTab);
      if (didMoveRef.current) triggerHaptic(14);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (activeIndex + 1) % count;
      triggerLiquidPulse();
      onChange(NAV_ITEMS[next].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (activeIndex - 1 + count) % count;
      triggerLiquidPulse();
      onChange(NAV_ITEMS[prev].id);
    }
  };

  const shownFloatIndex = isDragging ? dragIndexFloat : activeIndex;
  const pillTranslateX = shownFloatIndex * slotWidth;
  const pillScaleX = isDragging ? 1.09 + stretch : 1 + stretch;
  const pillScaleY = isDragging ? 1.1 - stretch * 0.35 : 1 - stretch * 0.25;
  const displayActiveIndex = isDragging ? hoveredIndex : activeIndex;

  return (
    <>
      {/* Hidden SVG refraction filter used by the liquid glass lens while dragging */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="liquid-refract" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.025 0.06"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="4.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/*
        Desktop (md+): fixed at TOP center
        Mobile (<md): fixed at BOTTOM center (respecting safe-area-inset-bottom)
      */}
      <nav
        aria-label="Navigasi utama"
        className={cn(
          'fixed left-1/2 z-40 -translate-x-1/2 transition-all duration-300',
          'bottom-3 md:bottom-auto md:top-4',
          'w-[calc(100%-1.5rem)] max-w-[420px] md:max-w-[520px]'
        )}
        style={{
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div
          className="liquid-nav-shell relative rounded-full p-1.5 select-none"
          onKeyDown={handleKeyDown}
          tabIndex={0}
          role="tablist"
          aria-orientation="horizontal"
        >
          {/* Subtle top specular glass glint along outer shell */}
          <div className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-70 dark:via-white/40" />

          {/* Draggable Track */}
          <div
            ref={trackRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            className={cn(
              'relative grid grid-cols-5 items-center touch-none',
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            )}
          >
            {/* Moving Liquid Glass Pill / Lens */}
            {slotWidth > 0 && (
              <div
                aria-hidden="true"
                className={cn(
                  'liquid-nav-pill pointer-events-none absolute inset-y-0 left-0 rounded-full will-change-transform',
                  isDragging && 'is-dragging'
                )}
                style={{
                  width: `${slotWidth}px`,
                  transform: `translate3d(${pillTranslateX}px, 0, 0) scale(${pillScaleX}, ${pillScaleY})`,
                  transition: isDragging
                    ? 'box-shadow 180ms ease, filter 180ms ease'
                    : isAnimatingSnap
                      ? 'transform 460ms cubic-bezier(0.34, 1.48, 0.52, 1), box-shadow 260ms ease'
                      : 'transform 380ms cubic-bezier(0.28, 1.25, 0.45, 1), box-shadow 220ms ease',
                }}
              />
            )}

            {/* Tabs */}
            {NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === displayActiveIndex;
              const isWorkoutBadge = item.id === 'workout' && hasActiveWorkout;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === item.id}
                  onClick={() => {
                    if (!didMoveRef.current && item.id !== activeTab) {
                      triggerLiquidPulse();
                      onChange(item.id);
                    }
                  }}
                  className={cn(
                    'relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-2 px-1 transition-all duration-200',
                    'md:flex-row md:gap-2 md:py-2.5 md:px-3',
                    'pointer-events-none', // Let the track handle unified tap + drag smoothly
                    isSelected
                      ? 'text-[var(--accent)] font-semibold scale-[1.04]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <span className="relative">
                    <Icon
                      className={cn(
                        'h-[19px] w-[19px] transition-transform duration-200 md:h-[18px] md:w-[18px]',
                        isSelected && 'drop-shadow-[0_0_8px_rgba(56,189,248,0.45)]'
                      )}
                    />
                    {isWorkoutBadge && (
                      <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white/80 dark:ring-slate-900" />
                      </span>
                    )}
                  </span>
                  <span className="text-[10.5px] leading-tight tracking-tight md:text-[13px]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tiny drag hint only on desktop subtle tooltip? Keeping clean without clutter */}
      </nav>
    </>
  );
}
