import type { CSSProperties } from 'react'

/**
 * Card back design — circuit-board themed back face.
 *
 * Layers: circuit grid → trace SVG → noise → vignette →
 *         inner border → corner brackets → logo → scanline
 */

interface CardBackProps {
  size?: 'sm' | 'md'
  className?: string
  style?: CSSProperties
}

/* ─── Size tokens ─── */
const SIZES = {
  sm: {
    grid: 12,
    node: 1,
    corner: 8,
    cornerThick: 1,
    logoSize: 6,
    promptSize: 0,
    innerBorder: 3,
    showTraces: false,
  },
  md: {
    grid: 20,
    node: 1.5,
    corner: 16,
    cornerThick: 1.5,
    logoSize: 13,
    promptSize: 16,
    innerBorder: 4,
    showTraces: true,
  },
} as const

/* ─── SVG trace paths (only rendered at md size) ─── */
const TRACE_SVG = (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none"
    style={{ opacity: 0.15 }}
    viewBox="0 0 220 308"
    fill="none"
    preserveAspectRatio="none"
  >
    <path d="M40 0 L40 80 L110 120 L110 200" stroke="#00c8ff" strokeWidth="0.5" />
    <path d="M180 0 L180 60 L130 100 L130 160" stroke="#00c8ff" strokeWidth="0.5" />
    <path d="M0 154 L60 154 L90 180 L160 180 L220 154" stroke="#00c8ff" strokeWidth="0.5" />
    <path d="M70 308 L70 240 L110 210" stroke="#00c8ff" strokeWidth="0.5" />
    <path d="M150 308 L150 260 L130 240 L130 200" stroke="#00c8ff" strokeWidth="0.5" />
    <circle cx="40" cy="80" r="2" fill="#00c8ff" opacity="0.3" />
    <circle cx="110" cy="120" r="2" fill="#00c8ff" opacity="0.3" />
    <circle cx="180" cy="60" r="2" fill="#00c8ff" opacity="0.3" />
    <circle cx="130" cy="100" r="2" fill="#00c8ff" opacity="0.3" />
    <circle cx="110" cy="200" r="2" fill="#00c8ff" opacity="0.3" />
    <circle cx="70" cy="240" r="2" fill="#00c8ff" opacity="0.3" />
    <circle cx="130" cy="240" r="2" fill="#00c8ff" opacity="0.3" />
  </svg>
)

/* ─── Noise SVG data URI ─── */
const NOISE_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

export function CardBack({ size = 'sm', className = '', style }: CardBackProps) {
  const t = SIZES[size]

  /* ── Outer container ── */
  const containerStyle: CSSProperties =
    size === 'sm'
      ? {
          width: 'var(--card-w)',
          height: 'var(--card-h)',
          borderRadius: 'calc(var(--gw) * 0.013)',
          ...style,
        }
      : {
          width: 220,
          aspectRatio: '1 / 1.4',
          borderRadius: 10,
          ...style,
        }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        ...containerStyle,
        background: '#0a0e14',
        border: '1px solid rgba(0,200,255,0.25)',
        boxShadow: '0 0 15px rgba(0,200,255,0.08), inset 0 0 30px rgba(0,200,255,0.03)',
      }}
    >
      {/* 1. Circuit grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            repeating-linear-gradient(0deg, transparent, transparent ${t.grid - 1}px, rgba(0,200,255,0.06) ${t.grid - 1}px, rgba(0,200,255,0.06) ${t.grid}px),
            repeating-linear-gradient(90deg, transparent, transparent ${t.grid - 1}px, rgba(0,200,255,0.06) ${t.grid - 1}px, rgba(0,200,255,0.06) ${t.grid}px)
          `,
          backgroundSize: `${t.grid}px ${t.grid}px`,
        }}
      />

      {/* 1b. Grid node dots */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle ${t.node}px at ${t.grid}px ${t.grid}px, rgba(0,200,255,0.15) 50%, transparent 50%)`,
          backgroundSize: `${t.grid}px ${t.grid}px`,
        }}
      />

      {/* 2. Trace SVG (md only) */}
      {t.showTraces && TRACE_SVG}

      {/* 3. Noise texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: NOISE_URI, opacity: 0.03 }}
      />

      {/* 4. Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)',
        }}
      />

      {/* 5. Inner border */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: t.innerBorder,
          border: '1px solid rgba(0,200,255,0.12)',
          borderRadius: size === 'sm' ? 'calc(var(--gw) * 0.008)' : 6,
        }}
      />

      {/* 6. Corner brackets */}
      <CornerBracket position="tl" length={t.corner} thickness={t.cornerThick} inset={t.innerBorder} />
      <CornerBracket position="tr" length={t.corner} thickness={t.cornerThick} inset={t.innerBorder} />
      <CornerBracket position="bl" length={t.corner} thickness={t.cornerThick} inset={t.innerBorder} />
      <CornerBracket position="br" length={t.corner} thickness={t.cornerThick} inset={t.innerBorder} />

      {/* 7. Center logo */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        {size === 'md' && (
          <span
            className="font-mono"
            style={{
              fontSize: t.promptSize,
              color: 'rgba(0,200,255,0.25)',
              marginBottom: 6,
            }}
          >
            {'>_'}
          </span>
        )}
        <span
          className="font-mono font-bold tracking-[0.2em]"
          style={{
            fontSize: t.logoSize,
            color: 'rgba(0,200,255,0.2)',
          }}
        >
          {size === 'sm' ? '>_ OP' : 'OVERLOAD PARTY'}
        </span>
      </div>

      {/* 8. Scanline */}
      <div
        className="absolute left-0 w-full pointer-events-none"
        style={{
          height: 40,
          background: 'linear-gradient(to bottom, transparent, rgba(0,200,255,0.03), transparent)',
          animation: 'card-scanline 4s linear infinite',
          top: -40,
        }}
      />
    </div>
  )
}

/* ─── Corner bracket helper ─── */
type Corner = 'tl' | 'tr' | 'bl' | 'br'

function CornerBracket({ position, length, thickness, inset }: { position: Corner; length: number; thickness: number; inset: number }) {
  const color = 'rgba(0,200,255,0.3)'
  const base: CSSProperties = {
    position: 'absolute',
    width: length,
    height: length,
    pointerEvents: 'none',
  }

  const borders: Record<Corner, CSSProperties> = {
    tl: { top: inset, left: inset, borderTop: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` },
    tr: { top: inset, right: inset, borderTop: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` },
    bl: { bottom: inset, left: inset, borderBottom: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` },
    br: { bottom: inset, right: inset, borderBottom: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` },
  }

  return <span data-corner={position} style={{ ...base, ...borders[position] }} />
}
