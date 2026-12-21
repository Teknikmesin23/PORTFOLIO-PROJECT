import { useId } from 'react';
import { useThemeMode } from '@/src/context/PreferencesContext';

interface CeritakuBookCoverProps {
  className?: string;
  compact?: boolean;
}

/**
 * Minimalist 2:3 literary SVG book cover for "Ceritaku Belum Selesai".
 * Fully local, theme-aware (Light/Dark), crisp at thumbnail and reader sizes.
 */
export default function CeritakuBookCover({
  className = '',
  compact = false,
}: CeritakuBookCoverProps) {
  const { theme } = useThemeMode();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const isDark = theme === 'dark';

  const bgTop = isDark ? '#151821' : '#f7f3ec';
  const bgBottom = isDark ? '#0e1017' : '#ebe4d8';
  const horizonGlow = isDark ? '#ff6a47' : '#ff4829';
  const inkPrimary = isDark ? '#f4efe7' : '#1b1815';
  const inkMuted = isDark ? 'rgba(244,239,231,0.68)' : 'rgba(27,24,21,0.64)';
  const ruleColor = isDark ? 'rgba(244,239,231,0.2)' : 'rgba(27,24,21,0.18)';
  const pathFill = isDark ? 'rgba(244,239,231,0.09)' : 'rgba(27,24,21,0.075)';
  const ridgeColor = isDark ? 'rgba(244,239,231,0.13)' : 'rgba(27,24,21,0.1)';
  const silhouette = isDark ? '#0b0d12' : '#241f1b';

  return (
    <svg
      viewBox="0 0 400 600"
      role="img"
      aria-label="Sampul buku Ceritaku Belum Selesai karya Ananda Nur Daffa Zain"
      className={`block aspect-[2/3] w-full select-none ${className}`}
      style={{
        borderRadius: compact ? '4px 10px 10px 4px' : '5px 12px 12px 5px',
      }}
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bgTop} />
          <stop offset="68%" stopColor={bgBottom} />
          <stop offset="100%" stopColor={isDark ? '#0b0d13' : '#e3dacb'} />
        </linearGradient>

        <radialGradient id={`glow-${uid}`} cx="50%" cy="62%" r="44%">
          <stop offset="0%" stopColor={horizonGlow} stopOpacity={isDark ? 0.42 : 0.32} />
          <stop offset="45%" stopColor={horizonGlow} stopOpacity={isDark ? 0.14 : 0.1} />
          <stop offset="100%" stopColor={horizonGlow} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`spine-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(0,0,0,0.28)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0.1)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </linearGradient>

        <linearGradient id={`road-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={horizonGlow} stopOpacity={isDark ? 0.55 : 0.42} />
          <stop offset="35%" stopColor={pathFill} stopOpacity="0.95" />
          <stop offset="100%" stopColor={pathFill} stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Cover Base */}
      <rect width="400" height="600" fill={`url(#bg-${uid})`} />

      {/* Quiet Editorial Inner Border */}
      <rect
        x="22"
        y="22"
        width="356"
        height="556"
        fill="none"
        stroke={ruleColor}
        strokeWidth="1"
      />

      {/* Horizon Light */}
      <ellipse cx="200" cy="378" rx="158" ry="120" fill={`url(#glow-${uid})`} />
      <circle
        cx="200"
        cy="376"
        r="24"
        fill={horizonGlow}
        fillOpacity={isDark ? 0.24 : 0.18}
      />
      <circle
        cx="200"
        cy="376"
        r="8.5"
        fill={horizonGlow}
        fillOpacity={isDark ? 0.85 : 0.78}
      />

      {/* Top Metadata Line */}
      <text
        x="200"
        y="62"
        textAnchor="middle"
        fill={inkMuted}
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="3.4"
        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
      >
        2022–2026
      </text>

      {/* Title Block */}
      <text
        x="200"
        y="128"
        textAnchor="middle"
        fill={inkPrimary}
        fontSize="37"
        fontWeight="900"
        letterSpacing="-0.8"
        fontFamily="'Inter', ui-sans-serif, system-ui, sans-serif"
      >
        CERITAKU
      </text>
      <text
        x="200"
        y="170"
        textAnchor="middle"
        fill={inkPrimary}
        fontSize="37"
        fontWeight="900"
        letterSpacing="-0.8"
        fontFamily="'Inter', ui-sans-serif, system-ui, sans-serif"
      >
        BELUM SELESAI
      </text>

      {/* Accent Editorial Hairline */}
      <line
        x1="176"
        y1="192"
        x2="224"
        y2="192"
        stroke={horizonGlow}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Subtitle (hidden only at micro-thumbnails if compact) */}
      {!compact && (
        <g
          fill={inkMuted}
          fontSize="11.5"
          fontStyle="italic"
          fontFamily="'Figtree', ui-sans-serif, system-ui, sans-serif"
          textAnchor="middle"
        >
          <text x="200" y="218">
            Tentang kehilangan, keberanian, dan perjalanan
          </text>
          <text x="200" y="236">
            menemukan kembali diri sendiri.
          </text>
        </g>
      )}

      {/* Minimalist Horizon & Distant Ridges */}
      <path
        d="M22 396 Q112 368 200 378 Q290 366 378 394 L378 492 L22 492 Z"
        fill={ridgeColor}
      />
      <line
        x1="22"
        y1="386"
        x2="378"
        y2="386"
        stroke={ruleColor}
        strokeWidth="0.9"
      />

      {/* Symbolic Winding Road Leading Toward the Horizon Light */}
      <path
        d="M197 382 L203 382 C209 415 245 452 292 492 L108 492 C155 452 191 415 197 382 Z"
        fill={`url(#road-${uid})`}
      />
      <path
        d="M200 388 L200 400 M200 412 L200 429 M200 444 L200 468"
        stroke={isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.55)'}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="1 0"
      />

      {/* Lone Traveller Silhouette */}
      <g transform="translate(200, 416)">
        <ellipse cx="0" cy="36" rx="14" ry="3.2" fill={horizonGlow} fillOpacity="0.18" />
        <circle cx="0" cy="-2" r="4.8" fill={silhouette} />
        <path
          d="M-6 6 C-6 4 6 4 6 6 L7 20 L4 20 L3.5 35 L0.8 35 L0 21 L-0.8 35 L-3.5 35 L-4 20 L-7 20 Z"
          fill={silhouette}
        />
      </g>

      {/* Bottom Literary Attribution */}
      <line
        x1="62"
        y1="492"
        x2="338"
        y2="492"
        stroke={ruleColor}
        strokeWidth="0.9"
      />
      <text
        x="200"
        y="526"
        textAnchor="middle"
        fill={inkPrimary}
        fontSize="12.5"
        fontWeight="700"
        letterSpacing="2.4"
        fontFamily="'Inter', ui-sans-serif, system-ui, sans-serif"
      >
        ANANDA NUR DAFFA ZAIN
      </text>
      <text
        x="200"
        y="550"
        textAnchor="middle"
        fill={inkMuted}
        fontSize="9.5"
        fontWeight="500"
        letterSpacing="2.6"
        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
      >
        FIRST EDITION
      </text>

      {/* Subtle Book Spine Crease */}
      <rect x="0" y="0" width="18" height="600" fill={`url(#spine-${uid})`} />
    </svg>
  );
}
