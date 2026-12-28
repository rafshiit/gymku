'use client';

import React from 'react';
import { MuscleGroup } from '@/lib/types';
import { MUSCLE_COLORS, MUSCLE_LABELS } from '@/lib/utils';

interface MuscleMapProps {
  primary: MuscleGroup;
  secondary?: MuscleGroup[];
  className?: string;
  compact?: boolean;
}

export function MuscleMap({
  primary,
  secondary = [],
  className = '',
  compact = false,
}: MuscleMapProps) {
  const accent = MUSCLE_COLORS[primary];
  const secondarySet = new Set(secondary);

  const getFill = (m: MuscleGroup) => {
    if (m === primary) return accent;
    if (secondarySet.has(m)) return `${accent}66`;
    return 'var(--muscle-idle)';
  };

  const getOpacity = (m: MuscleGroup) => {
    if (m === primary) return 1;
    if (secondarySet.has(m)) return 0.9;
    return 1;
  };

  const getFilter = (m: MuscleGroup) =>
    m === primary ? 'url(#muscle-glow)' : undefined;

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 220 210"
        className={compact ? 'w-full h-auto max-w-[160px]' : 'w-full h-auto max-w-[260px]'}
        role="img"
        aria-label={`Peta otot: utama ${MUSCLE_LABELS[primary]}`}
      >
        <defs>
          <filter id="muscle-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* FRONT VIEW (center x = 58) */}
        <g transform="translate(8, 6)">
          {/* Head & Neck */}
          <circle cx="50" cy="18" r="11" fill="var(--muscle-body)" />
          <rect x="45" y="28" width="10" height="8" rx="3" fill="var(--muscle-body)" />
          {/* Torso base */}
          <path
            d="M30 38 C30 34 70 34 70 38 L66 96 C66 102 34 102 34 96 Z"
            fill="var(--muscle-body)"
          />
          {/* Arms base */}
          <path d="M29 40 L17 72 L13 102 L22 104 L28 76 L34 52 Z" fill="var(--muscle-body)" />
          <path d="M71 40 L83 72 L87 102 L78 104 L72 76 L66 52 Z" fill="var(--muscle-body)" />
          {/* Legs base */}
          <path d="M35 98 L33 145 L34 182 L45 182 L48 145 L49 102 Z" fill="var(--muscle-body)" />
          <path d="M65 98 L67 145 L66 182 L55 182 L52 145 L51 102 Z" fill="var(--muscle-body)" />

          {/* SHOULDERS (Delts) */}
          <ellipse
            cx="28" cy="43" rx="7.5" ry="6.5" transform="rotate(-15 28 43)"
            fill={getFill('shoulders')} opacity={getOpacity('shoulders')} filter={getFilter('shoulders')}
          />
          <ellipse
            cx="72" cy="43" rx="7.5" ry="6.5" transform="rotate(15 72 43)"
            fill={getFill('shoulders')} opacity={getOpacity('shoulders')} filter={getFilter('shoulders')}
          />

          {/* CHEST */}
          <path
            d="M34 40 Q42 38 49 41 L49 58 Q40 60 33 54 Z"
            fill={getFill('chest')} opacity={getOpacity('chest')} filter={getFilter('chest')}
          />
          <path
            d="M66 40 Q58 38 51 41 L51 58 Q60 60 67 54 Z"
            fill={getFill('chest')} opacity={getOpacity('chest')} filter={getFilter('chest')}
          />

          {/* CORE (Abs) */}
          <rect x="40" y="61" width="9" height="8" rx="2" fill={getFill('core')} filter={getFilter('core')} />
          <rect x="51" y="61" width="9" height="8" rx="2" fill={getFill('core')} filter={getFilter('core')} />
          <rect x="40" y="71" width="9" height="8" rx="2" fill={getFill('core')} filter={getFilter('core')} />
          <rect x="51" y="71" width="9" height="8" rx="2" fill={getFill('core')} filter={getFilter('core')} />
          <rect x="41" y="81" width="8" height="10" rx="2" fill={getFill('core')} filter={getFilter('core')} />
          <rect x="51" y="81" width="8" height="10" rx="2" fill={getFill('core')} filter={getFilter('core')} />

          {/* BICEPS */}
          <ellipse
            cx="24" cy="61" rx="4.5" ry="10" transform="rotate(14 24 61)"
            fill={getFill('biceps')} filter={getFilter('biceps')}
          />
          <ellipse
            cx="76" cy="61" rx="4.5" ry="10" transform="rotate(-14 76 61)"
            fill={getFill('biceps')} filter={getFilter('biceps')}
          />

          {/* QUADS */}
          <path
            d="M35 103 Q42 100 48 106 L46 138 Q40 142 35 135 Z"
            fill={getFill('quads')} filter={getFilter('quads')}
          />
          <path
            d="M65 103 Q58 100 52 106 L54 138 Q60 142 65 135 Z"
            fill={getFill('quads')} filter={getFilter('quads')}
          />

          {/* CALVES (front hint) */}
          <ellipse cx="38" cy="158" rx="3.2" ry="10" fill={getFill('calves')} opacity={primary === 'calves' ? 0.6 : 0.45} />
          <ellipse cx="62" cy="158" rx="3.2" ry="10" fill={getFill('calves')} opacity={primary === 'calves' ? 0.6 : 0.45} />

          <text x="50" y="198" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--text-muted)">
            DEPAN
          </text>
        </g>

        {/* BACK VIEW (center x = 162) */}
        <g transform="translate(112, 6)">
          {/* Head & Neck */}
          <circle cx="50" cy="18" r="11" fill="var(--muscle-body)" />
          <rect x="45" y="28" width="10" height="8" rx="3" fill="var(--muscle-body)" />
          {/* Torso base */}
          <path
            d="M30 38 C30 34 70 34 70 38 L66 96 C66 102 34 102 34 96 Z"
            fill="var(--muscle-body)"
          />
          {/* Arms base */}
          <path d="M29 40 L17 72 L13 102 L22 104 L28 76 L34 52 Z" fill="var(--muscle-body)" />
          <path d="M71 40 L83 72 L87 102 L78 104 L72 76 L66 52 Z" fill="var(--muscle-body)" />
          {/* Legs base */}
          <path d="M35 98 L33 145 L34 182 L45 182 L48 145 L49 102 Z" fill="var(--muscle-body)" />
          <path d="M65 98 L67 145 L66 182 L55 182 L52 145 L51 102 Z" fill="var(--muscle-body)" />

          {/* REAR SHOULDERS */}
          <ellipse
            cx="28" cy="43" rx="7.5" ry="6.5" transform="rotate(-15 28 43)"
            fill={getFill('shoulders')} filter={getFilter('shoulders')}
          />
          <ellipse
            cx="72" cy="43" rx="7.5" ry="6.5" transform="rotate(15 72 43)"
            fill={getFill('shoulders')} filter={getFilter('shoulders')}
          />

          {/* BACK (Traps + Lats) */}
          <path
            d="M40 34 L60 34 L67 47 L56 84 L44 84 L33 47 Z"
            fill={getFill('back')} filter={getFilter('back')}
          />
          {/* Lower back subtle line */}
          <line x1="50" y1="36" x2="50" y2="82" stroke="var(--muscle-body)" strokeWidth="1.2" opacity="0.6" />

          {/* TRICEPS */}
          <ellipse
            cx="24" cy="62" rx="4.5" ry="10.5" transform="rotate(14 24 62)"
            fill={getFill('triceps')} filter={getFilter('triceps')}
          />
          <ellipse
            cx="76" cy="62" rx="4.5" ry="10.5" transform="rotate(-14 76 62)"
            fill={getFill('triceps')} filter={getFilter('triceps')}
          />

          {/* GLUTES */}
          <path
            d="M34 86 Q42 84 49 88 L49 106 Q40 109 34 102 Z"
            fill={getFill('glutes')} filter={getFilter('glutes')}
          />
          <path
            d="M66 86 Q58 84 51 88 L51 106 Q60 109 66 102 Z"
            fill={getFill('glutes')} filter={getFilter('glutes')}
          />

          {/* HAMSTRINGS */}
          <path
            d="M35 109 Q42 108 48 111 L46 140 Q40 142 35 136 Z"
            fill={getFill('hamstrings')} filter={getFilter('hamstrings')}
          />
          <path
            d="M65 109 Q58 108 52 111 L54 140 Q60 142 65 136 Z"
            fill={getFill('hamstrings')} filter={getFilter('hamstrings')}
          />

          {/* CALVES */}
          <ellipse
            cx="39" cy="158" rx="4.8" ry="11.5"
            fill={getFill('calves')} filter={getFilter('calves')}
          />
          <ellipse
            cx="61" cy="158" rx="4.8" ry="11.5"
            fill={getFill('calves')} filter={getFilter('calves')}
          />

          <text x="50" y="198" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--text-muted)">
            BELAKANG
          </text>
        </g>
      </svg>

      {!compact && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium bg-black/5 dark:bg-white/10">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
            Utama: {MUSCLE_LABELS[primary]}
          </span>
          {secondary.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium bg-black/5 dark:bg-white/10">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: `${accent}77` }} />
              Sekunder: {secondary.map((m) => MUSCLE_LABELS[m]).join(', ')}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
