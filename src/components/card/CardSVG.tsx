/**
 * CardSVG.tsx
 * Overload Party — SVG カードコンポーネント
 *
 * 使い方:
 *   <CardSVG card={cardData} width={152} />
 *   <CardSVG card={cardData} width={280} onClick={() => openModal(card)} />
 *
 * width だけ変えれば viewBox スケーリングで全要素が比率を保つ。
 */

import { getCardImageUrl } from '@/lib/assets/cardImage'

// ------------------------------------------------------------------ types ---

export type Faction = 'SHE' | 'Tenki' | 'Sugar' | 'Tuners' | 'Neutral'

export type StatsType =
  | 'full'    // Resource系: TP/AV + 維持費/SLA/Deploy
  | 'attach'  // Attachment系: 維持費/SLA/Deploy のみ
  | 'none'    // Strategy 等: stats 非表示

export interface CardEffect {
  title: string | null
  body: string
}

export interface CardSVGProps {
  card: {
    id: string
    name: string
    label: string
    faction: Faction
    resizable: boolean
    elastic: boolean
    statsType?: StatsType
    isDB?: boolean
    tp?: number
    av?: number
    maintenance?: number
    sla?: number
    deploy?: number
    effects: CardEffect[]
  }
  artNo?: number
  width?: number
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
}

// --------------------------------------------------------------- theme map ---

interface FactionTheme {
  frame: string
  frameStroke: string
  header: string
  badgeBorder: string
  badgeText: string
  illBg: string
  illBorder: string
  effBg: string
  effBorder: string
  effLabel: string
  effTitle: string
  footBg: string
  footText: string
}

const THEMES: Record<string, FactionTheme> = {
  SHE: {
    frame: '#E8640A', frameStroke: '#C04E00', header: '#F97316',
    badgeBorder: '#FED7AA', badgeText: '#C04E00',
    illBg: '#FEF3E8', illBorder: '#F97316',
    effBg: '#FFF7ED', effBorder: '#FED7AA', effLabel: '#92400E', effTitle: '#C04E00',
    footBg: '#FFF7ED', footText: '#D97706',
  },
  Tenki: {
    frame: '#1D6FA4', frameStroke: '#155E8A', header: '#2E8FC6',
    badgeBorder: '#BAE6FD', badgeText: '#075985',
    illBg: '#EFF8FF', illBorder: '#2E8FC6',
    effBg: '#F0F9FF', effBorder: '#BAE6FD', effLabel: '#075985', effTitle: '#0369A1',
    footBg: '#F0F9FF', footText: '#0EA5E9',
  },
  Sugar: {
    frame: '#16803C', frameStroke: '#0F6130', header: '#22C55E',
    badgeBorder: '#BBF7D0', badgeText: '#14532D',
    illBg: '#F0FDF4', illBorder: '#22C55E',
    effBg: '#F0FDF4', effBorder: '#BBF7D0', effLabel: '#14532D', effTitle: '#15803D',
    footBg: '#F0FDF4', footText: '#16A34A',
  },
  Tuners: {
    frame: '#7C1D1D', frameStroke: '#5F1515', header: '#DC2626',
    badgeBorder: '#FECACA', badgeText: '#7F1D1D',
    illBg: '#FFF5F5', illBorder: '#DC2626',
    effBg: '#FFF5F5', effBorder: '#FECACA', effLabel: '#7F1D1D', effTitle: '#B91C1C',
    footBg: '#FFF5F5', footText: '#DC2626',
  },
  Neutral: {
    frame: '#64748B', frameStroke: '#475569', header: '#94A3B8',
    badgeBorder: '#CBD5E1', badgeText: '#475569',
    illBg: '#F1F5F9', illBorder: '#94A3B8',
    effBg: '#F8FAFC', effBorder: '#CBD5E1', effLabel: '#64748B', effTitle: '#334155',
    footBg: '#F8FAFC', footText: '#94A3B8',
  },
}

// --------------------------------------------------------- layout constants ---

const W = 152
const IN = 5

const HDR_H = 22
const BADGE_H = 14
const ILL_H = 94
const EFF_H = 26
const STATS_H = 47
const FOOT_H = 11

const Y_HDR = IN
const Y_BADGE = Y_HDR + HDR_H
const Y_ILL = Y_BADGE + BADGE_H
const Y_EFF = Y_ILL + ILL_H
const Y_STATS = Y_EFF + EFF_H
const Y_FOOT = Y_STATS + STATS_H
const CARD_H = Y_FOOT + FOOT_H + 6

const bx = IN + 2
const bw = W - IN * 2 - 4

// ------------------------------------------------------- sub-components ---

function FactionLogo({ faction, cx, cy }: { faction: string; cx: number; cy: number }) {
  if (faction === 'SHE') {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r="7.5" fill="rgba(255,255,255,0.2)" />
        <path d="M-2.8,1.4 Q0,4.2 2.8,1.4" fill="none" stroke="#FFF" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M1.6,0.2 L2.8,1.4 L1.6,2.6" fill="none" stroke="#FFF" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-2.8,-1.8 Q-1.4,-4.8 0,-3.8 Q1.4,-4.8 2.8,-1.8" fill="none" stroke="#FFF" strokeWidth="1.1" strokeLinecap="round" />
      </g>
    )
  }
  if (faction === 'Tenki') {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r="7.5" fill="rgba(255,255,255,0.2)" />
        <path d="M-4,1 Q-3,-3 0,-3.5 Q3,-3 4,1 Q2,2 0,2 Q-2,2 -4,1Z" fill="none" stroke="#FFF" strokeWidth="1.1" />
        <path d="M0,3 L0,6 M-2,3.5 L-3,6 M2,3.5 L3,6" fill="none" stroke="#FFF" strokeWidth="1" strokeLinecap="round" />
      </g>
    )
  }
  if (faction === 'Sugar') {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r="7.5" fill="rgba(255,255,255,0.2)" />
        <circle cx="-2" cy="-2" r="2.2" fill="#FFF" opacity="0.9" />
        <circle cx="2" cy="-2" r="2.2" fill="#FFF" opacity="0.7" />
        <circle cx="-2" cy="2" r="2.2" fill="#FFF" opacity="0.7" />
        <circle cx="2" cy="2" r="2.2" fill="#FFF" opacity="0.5" />
      </g>
    )
  }
  if (faction === 'Tuners') {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r="7.5" fill="rgba(255,255,255,0.2)" />
        <ellipse rx="5" ry="3.5" fill="none" stroke="#FFF" strokeWidth="1.3" />
        <circle r="1.5" fill="#FFF" />
      </g>
    )
  }
  return (
    <g transform={`translate(${cx},${cy})`}>
      <circle r="7.5" fill="rgba(255,255,255,0.15)" />
      <text y="3.5" fontFamily="sans-serif" fontSize="7.5" fontWeight="700" fill="#FFF" textAnchor="middle">N</text>
    </g>
  )
}

function BadgeRow({
  label, resizable, elastic, th, badgeY,
}: {
  label: string; resizable: boolean; elastic: boolean
  th: FactionTheme; badgeY: number
}) {
  const boff = label.length * 5.0 + 10
  return (
    <>
      <rect x={bx + 3} y={badgeY + 2} width={boff} height={10} rx={5} fill="#FFFFFF" stroke={th.badgeBorder} strokeWidth="0.5" />
      <text x={bx + 3 + boff / 2} y={badgeY + 9} fontFamily="sans-serif" fontSize={6} fontWeight="700" fill={th.badgeText} textAnchor="middle">{label}</text>
      {resizable && (
        <>
          <rect x={bx + 5 + boff} y={badgeY + 2} width={12} height={10} rx={5} fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="0.5" />
          <text x={bx + 5 + boff + 6} y={badgeY + 9} fontFamily="sans-serif" fontSize={6} fontWeight="700" fill="#4338CA" textAnchor="middle">R</text>
        </>
      )}
      {elastic && (
        <>
          <rect x={bx + 5 + boff + (resizable ? 14 : 0)} y={badgeY + 2} width={12} height={10} rx={5} fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="0.5" />
          <text x={bx + 5 + boff + (resizable ? 14 : 0) + 6} y={badgeY + 9} fontFamily="sans-serif" fontSize={6} fontWeight="700" fill="#065F46" textAnchor="middle">E</text>
        </>
      )}
    </>
  )
}

function EffectRow({ effects, th, y }: { effects: CardEffect[]; th: FactionTheme; y: number }) {
  const eff = effects[0]
  const hasEff = eff && eff.title && eff.body !== '—'
  return (
    <>
      <rect x={bx} y={y} width={bw} height={EFF_H} rx={3} fill={th.effBg} stroke={th.effBorder} strokeWidth="0.6" />
      <text x={bx + 5} y={y + 8} fontFamily="sans-serif" fontSize={5} fontWeight="700" fill={th.effLabel} opacity="0.5">Effect</text>
      {hasEff ? (
        <>
          <text x={bx + 5} y={y + 17} fontFamily="sans-serif" fontSize={7.5} fontWeight="700" fill={th.effTitle}>{eff.title}</text>
          <text x={W - IN - 5} y={y + 17} fontFamily="sans-serif" fontSize={8} fill={th.effTitle} textAnchor="end" opacity="0.5">{'\u25BC'}</text>
        </>
      ) : (
        <text x={bx + 5} y={y + 17} fontFamily="sans-serif" fontSize={6.5} fill={th.effLabel} fontStyle="italic" opacity="0.5">{'— no effect —'}</text>
      )}
    </>
  )
}

function StatsBlock({
  statsType, isDB, tp, av, maintenance, sla, deploy, y,
}: {
  statsType: StatsType; isDB: boolean
  tp: number; av: number; maintenance: number; sla: number; deploy: number
  y: number
}) {
  if (statsType === 'none') return null

  const half = Math.round(bw / 2) - 2
  const third = Math.floor(bw / 3) - 1
  const third2 = bw - third * 2 - 2
  const yb = y + 22 + 3

  const tpColor = isDB ? '#A855F7' : '#F97316'
  const tpTextC = isDB ? '#7C3AED' : '#EA580C'
  const tpBg = isDB ? '#F5F0FF' : '#FFF0E0'
  const tpLabel = isDB ? 'Yield' : 'TP'

  const bottomRow = (yStart: number) => (
    <>
      <rect x={bx} y={yStart} width={third} height={22} rx={4} fill="#EEF2FF" />
      <text x={bx + 4} y={yStart + 8} fontFamily="sans-serif" fontSize={5} fill="#4338CA">{'\u7DAD\u6301\u8CBB'}</text>
      <text x={bx + third - 3} y={yStart + 19} fontFamily="sans-serif" fontSize={statsType === 'attach' ? 12 : 11} fontWeight="800" fill="#2563EB" textAnchor="end">{maintenance}</text>

      <rect x={bx + third + 1} y={yStart} width={third} height={22} rx={4} fill="#FDF4FF" />
      <text x={bx + third + 5} y={yStart + 8} fontFamily="sans-serif" fontSize={5} fill="#9333EA">{'SLA\u7F70\u5247'}</text>
      <text x={bx + third * 2 - 2} y={yStart + 19} fontFamily="sans-serif" fontSize={statsType === 'attach' ? 12 : 11} fontWeight="800" fill="#7C3AED" textAnchor="end">{sla}</text>

      <rect x={bx + third * 2 + 2} y={yStart} width={third2} height={22} rx={4} fill="#FFF7ED" />
      <text x={bx + third * 2 + 6} y={yStart + 8} fontFamily="sans-serif" fontSize={5} fill="#D97706">Deploy</text>
      <text x={W - IN - 4} y={yStart + 19} fontFamily="sans-serif" fontSize={statsType === 'attach' ? 12 : 11} fontWeight="800" fill="#D97706" textAnchor="end">{deploy}</text>
    </>
  )

  if (statsType === 'attach') {
    return <>{bottomRow(y + 2)}</>
  }

  return (
    <>
      <rect x={bx} y={y} width={half} height={22} rx={4} fill={tpBg} />
      <text x={bx + 4} y={y + 8} fontFamily="sans-serif" fontSize={5.5} fontWeight="700" fill={tpTextC}>{tpLabel}</text>
      <text x={bx + half - 3} y={y + 19} fontFamily="sans-serif" fontSize={13} fontWeight="800" fill={tpColor} textAnchor="end">{tp}</text>

      <rect x={bx + half + 4} y={y} width={half} height={22} rx={4} fill="#E0F7FA" />
      <text x={bx + half + 8} y={y + 8} fontFamily="sans-serif" fontSize={5.5} fontWeight="700" fill="#0891B2">AV</text>
      <text x={W - IN - 4} y={y + 19} fontFamily="sans-serif" fontSize={13} fontWeight="800" fill="#0891B2" textAnchor="end">{av}</text>

      {bottomRow(yb)}
    </>
  )
}

// ---------------------------------------------------------------- main ---

export function CardSVG({
  card,
  artNo = 0,
  width,
  onClick,
  className,
  style,
}: CardSVGProps) {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const th = (THEMES[card.faction] ?? THEMES['Neutral'])!

  const statsType: StatsType = card.statsType
    ?? (card.tp != null && card.av != null ? 'full' : 'none')

  const dispName = card.name.length > 10 ? card.name.slice(0, 9) + '\u2026' : card.name

  const clipId = `ill-clip-${card.id}`

  return (
    <svg
      viewBox={`0 0 ${W} ${CARD_H}`}
      {...(width != null ? { width } : {})}
      xmlns="http://www.w3.org/2000/svg"
      onClick={onClick}
      className={className}
      style={{ display: 'block', cursor: onClick ? 'pointer' : 'default', ...style }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={bx} y={Y_ILL} width={bw} height={ILL_H} rx={3} />
        </clipPath>
      </defs>

      {/* outer frame */}
      <rect x={0} y={0} width={W} height={CARD_H} rx={10} fill={th.frame} stroke={th.frameStroke} strokeWidth="1.5" />
      {/* inner white body */}
      <rect x={IN} y={IN} width={W - IN * 2} height={CARD_H - IN * 2} rx={7} fill="#FFFEF8" />

      {/* header band */}
      <rect x={IN} y={Y_HDR} width={W - IN * 2} height={HDR_H + 2} rx={7} fill={th.header} />
      <rect x={IN} y={Y_HDR + HDR_H - 4} width={W - IN * 2} height={4} fill={th.header} />
      <text x={14} y={Y_HDR + 15} fontFamily="sans-serif" fontSize={11} fontWeight="700" fill="#FFF">{dispName}</text>
      <FactionLogo faction={card.faction} cx={W - 14} cy={Y_HDR + 11} />

      {/* badge band */}
      <rect x={IN} y={Y_BADGE} width={W - IN * 2} height={BADGE_H} fill="rgba(255,255,255,0.92)" />
      <BadgeRow label={card.label} resizable={card.resizable} elastic={card.elastic} th={th} badgeY={Y_BADGE} />

      {/* illustration area */}
      <rect x={bx} y={Y_ILL} width={bw} height={ILL_H} rx={3} fill={th.illBg} stroke={th.illBorder} strokeWidth="0.6" />
      <image
        href={getCardImageUrl(card.id, artNo)}
        x={bx}
        y={Y_ILL}
        width={bw}
        height={ILL_H}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clipId})`}
      />

      {/* effect row */}
      <EffectRow effects={card.effects} th={th} y={Y_EFF} />

      {/* stats */}
      <StatsBlock
        statsType={statsType}
        isDB={card.isDB ?? false}
        tp={card.tp ?? 0}
        av={card.av ?? 0}
        maintenance={card.maintenance ?? 0}
        sla={card.sla ?? 0}
        deploy={card.deploy ?? 0}
        y={Y_STATS}
      />

      {/* footer */}
      <rect x={IN} y={Y_FOOT} width={W - IN * 2} height={CARD_H - IN - Y_FOOT} rx={7} fill={th.footBg} />
      <rect x={IN} y={Y_FOOT} width={W - IN * 2} height={5} fill={th.footBg} />
      <text x={W / 2} y={Y_FOOT + 9} fontFamily="sans-serif" fontSize={4.5} fill={th.footText} textAnchor="middle">{card.id}  /  Overload Party</text>
    </svg>
  )
}

export default CardSVG
