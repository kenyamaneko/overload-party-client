import { useRef, type CSSProperties, type ReactNode } from 'react'
import type { Field, OpponentField, Zone } from '@/types/game'
import { FieldSlot } from './FieldSlot'
import { AttachmentLines } from './AttachmentLines'
import { CardBack } from '@/components/card'

const gapStyle = { gap: 'calc(var(--gw) * 0.02)' }

interface FieldLayoutProps {
  field: Field | OpponentField
  isOpponent?: boolean
  trashCount: number
  repoCount: number
  label: string
  budget: number
  insight: number
  stampContent?: ReactNode
  highlightZones?: Zone[]
  placedInstanceId?: string | null
  placedIds?: Set<string>
  hitIds?: Set<string>
  dyingIds?: Set<string>
  attackableIds?: Set<string>
  selectedIds?: Set<string>
  selectedSlot?: { zone: string; index: number } | null
  flippingIds?: Set<string>
  onSlotClick?: (zone: string, index: number) => void
  onCardLongPress?: (cardId: string) => void
}

/**
 * 7-visual-column field layout (ratio-based cards).
 *
 * Player (bottom half):
 *   [SUP1] | [FE1] [FE2] [FE3] | [Deck]
 *   [SUP2] | [BE1] [BE2] [BE3] | [Trash]
 *   [SUP3] | [=====INFO======] | [Stamp]
 *
 * Opponent (top half, point-symmetric / 180° rotated):
 *   [Stamp] | [=====INFO======] | [SUP3]
 *   [Trash] | [BE3]  [BE2] [BE1] | [SUP2]
 *   [Deck]  | [FE3]  [FE2] [FE1] | [SUP1]
 */
export function FieldLayout({ field, isOpponent = false, trashCount, repoCount, label, budget, insight, stampContent, highlightZones, placedInstanceId, placedIds, hitIds, dyingIds, attackableIds, selectedIds, selectedSlot, flippingIds, onSlotClick, onCardLongPress }: FieldLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const feSlots = field.frontend
  const beSlots = field.backend
  const supSlots = field.support

  const isFrontendHighlighted = highlightZones?.includes('frontend') ?? false
  const isBackendHighlighted = highlightZones?.includes('backend') ?? false
  const isSupportHighlighted = highlightZones?.includes('support') ?? false

  const isPlaced = (id: string | undefined) =>
    id != null && (id === placedInstanceId || (placedIds?.has(id) ?? false))
  const isHit = (id: string | undefined) =>
    id != null && (hitIds?.has(id) ?? false)
  const isDying = (id: string | undefined) =>
    id != null && (dyingIds?.has(id) ?? false)
  const isAttackable = (id: string | undefined) =>
    id != null && (attackableIds?.has(id) ?? false)
  const isFlipping = (id: string | undefined) =>
    id != null && (flippingIds?.has(id) ?? false)
  const isSelected = (id: string | undefined) =>
    id != null && (selectedIds?.has(id) ?? false)

  const feRow = feSlots.map((slot, i) => (
    <FieldSlot key={`fe-${i}`} resource={slot} zone="frontend" index={i} isOpponent={isOpponent} isHighlighted={isFrontendHighlighted && !slot} isPlaced={isPlaced(slot?.instanceID)} isHit={isHit(slot?.instanceID)} isDying={isDying(slot?.instanceID)} canAttack={isAttackable(slot?.instanceID)} isSelected={isSelected(slot?.instanceID)} onSlotClick={onSlotClick} onLongPress={onCardLongPress} />
  ))
  const beRow = beSlots.map((slot, i) => (
    <FieldSlot key={`be-${i}`} resource={slot} zone="backend" index={i} isOpponent={isOpponent} isHighlighted={isBackendHighlighted && !slot} isPlaced={isPlaced(slot?.instanceID)} isHit={isHit(slot?.instanceID)} isDying={isDying(slot?.instanceID)} canAttack={isAttackable(slot?.instanceID)} isSelected={isSelected(slot?.instanceID)} onSlotClick={onSlotClick} onLongPress={onCardLongPress} />
  ))
  const supCells = supSlots.map((slot, i) => (
    <FieldSlot key={`sup-${i}`} support={slot} zone="support" index={i} isOpponent={isOpponent} isHighlighted={isSupportHighlighted && !slot} isPlaced={isPlaced(slot?.instanceID)} isFlipping={isFlipping(slot?.instanceID)} isSelected={selectedSlot?.zone === 'support' && selectedSlot.index === i} onSlotClick={onSlotClick} onLongPress={onCardLongPress} />
  ))

  const deckCell = <DeckPile key="deck" count={repoCount} />
  const trashCell = <UtilitySlot key="trash" label="TRASH" count={trashCount} />
  const infoCell = <PlayerInfoCell key="info" label={label} isOpponent={isOpponent} budget={budget} insight={insight} />
  const stampCell = stampContent
    ? <div key="stamp" style={{ width: 'var(--card-w)', height: 'var(--card-h)' }}>{stampContent}</div>
    : <div key="stamp-empty" style={{ width: 'var(--card-w)', height: 'var(--card-h)' }} />

  // Extra spacer between zones
  const sp = { width: 'calc(var(--gw) * 0.01)' }

  if (isOpponent) {
    return (
      <div className="flex flex-col items-center" style={gapStyle}>
        {/* Row 1: Stamp + [sp] + Info(3 wide) + [sp] + Sup3 */}
        <div className="flex" style={gapStyle}>
          {stampCell}<div style={sp} />{infoCell}<div style={sp} />{supCells[2]}
        </div>
        {/* Row 2: Trash + [sp] + Back(3) reversed + [sp] + Sup2 */}
        <div className="flex" style={gapStyle}>
          {trashCell}<div style={sp} />{[...beRow].reverse()}<div style={sp} />{supCells[1]}
        </div>
        {/* Row 3: Deck + [sp] + Front(3) reversed + [sp] + Sup1 */}
        <div className="flex" style={gapStyle}>
          {deckCell}<div style={sp} />{[...feRow].reverse()}<div style={sp} />{supCells[0]}
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="flex flex-col items-center relative" style={gapStyle}>
      {/* Row 1: Sup1 + [sp] + Front(3) + [sp] + Deck */}
      <div className="flex" style={gapStyle}>
        {supCells[0]}<div style={sp} />{feRow}<div style={sp} />{deckCell}
      </div>
      {/* Row 2: Sup2 + [sp] + Back(3) + [sp] + Trash */}
      <div className="flex" style={gapStyle}>
        {supCells[1]}<div style={sp} />{beRow}<div style={sp} />{trashCell}
      </div>
      {/* Row 3: Sup3 + [sp] + Info(3 wide) + [sp] + Stamp */}
      <div className="flex" style={gapStyle}>
        {supCells[2]}<div style={sp} />{infoCell}<div style={sp} />{stampCell}
      </div>
      {!isOpponent && (
        <AttachmentLines field={field as Field} containerRef={containerRef} />
      )}
    </div>
  )
}

function PlayerInfoCell({ label, isOpponent, budget, insight }: { label: string; isOpponent: boolean; budget: number; insight: number }) {
  const style: CSSProperties = {
    // 3 card widths + 2 gaps
    width: 'calc(var(--card-w) * 3 + var(--gw) * 0.02 * 2)',
    height: 'var(--card-h)',
  }

  return (
    <div
      className="clip-sm relative overflow-hidden flex items-center justify-center"
      style={{ ...style, gap: 'calc(var(--gw) * 0.02)' }}
    >
      <div
        className="absolute inset-0 clip-sm border pointer-events-none"
        style={{ borderColor: 'color-mix(in srgb, var(--color-battle-cyan) 15%, transparent)' }}
      />
      {/* Semi-transparent white overlay */}
      <div
        className="absolute inset-0 pointer-events-none bg-white/[0.06]"
      />
      {/* Icon */}
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: 'calc(var(--gw) * 0.09)',
          height: 'calc(var(--gw) * 0.09)',
          background: 'rgba(0,200,255,0.08)',
          border: '1px solid rgba(0,200,255,0.2)',
        }}
      >
        <span style={{ fontSize: 'calc(var(--gw) * 0.042)' }}>
          {isOpponent ? '👾' : '👤'}
        </span>
      </div>
      {/* Name + stats */}
      <div className="relative flex flex-col font-mono" style={{ gap: 'calc(var(--gw) * 0.005)' }}>
        <span
          className="font-bold tracking-wider"
          style={{
            color: 'rgba(0,200,255,0.5)',
            fontSize: 'calc(var(--gw) * 0.028)',
          }}
        >
          {label}
        </span>
        <span className="font-bold" style={{ color: '#ffa94d', fontSize: 'calc(var(--gw) * 0.026)' }}>
          Budget: {budget}
        </span>
        <span className="font-bold" style={{ color: '#21c8f6', fontSize: 'calc(var(--gw) * 0.026)' }}>
          Insight: {insight}
        </span>
      </div>
    </div>
  )
}

function DeckPile({ count }: { count: number }) {
  if (count === 0) {
    return <UtilitySlot label="DECK" count={0} />
  }

  const layers = Math.min(count, 3)

  return (
    <div
      className="relative"
      style={{ width: 'var(--card-w)', height: 'var(--card-h)' }}
    >
      {/* Stacked card backs */}
      {Array.from({ length: layers }, (_, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            top: -(layers - 1 - i) * 2,
            left: (layers - 1 - i) * 2,
            zIndex: i,
          }}
        >
          <CardBack size="sm" />
        </div>
      ))}
      {/* Count badge */}
      <div
        className="absolute font-mono font-bold text-center"
        style={{
          bottom: 'calc(var(--gw) * -0.015)',
          left: 0,
          right: 0,
          fontSize: 'calc(var(--gw) * 0.022)',
          color: 'rgba(0,200,255,0.4)',
          zIndex: layers + 1,
        }}
      >
        {count}
      </div>
    </div>
  )
}

function UtilitySlot({ label, count }: { label: string; count: number }) {
  const style: CSSProperties = {
    width: 'var(--card-w)',
    height: 'var(--card-h)',
    background: 'color-mix(in srgb, var(--color-battle-cyan) 2%, transparent)',
  }

  return (
    <div
      className="clip-sm relative flex flex-col items-center justify-center"
      style={style}
    >
      <div
        className="absolute inset-0 clip-sm border border-dashed pointer-events-none"
        style={{ borderColor: 'color-mix(in srgb, var(--color-battle-cyan) 20%, transparent)' }}
      />
      <span className="font-mono tracking-wider" style={{ fontSize: 'calc(var(--gw) * 0.025)', color: 'rgba(0,200,255,0.25)' }}>
        {label}
      </span>
      <span className="font-bold" style={{ fontSize: 'calc(var(--gw) * 0.04)', color: 'rgba(0,200,255,0.3)' }}>
        {count}
      </span>
    </div>
  )
}
