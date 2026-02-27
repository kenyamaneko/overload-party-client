import type { CSSProperties } from 'react'
import type { ResourceInstance, SupportInstance, HiddenSupportInstance } from '@/types/game'
import { useCardStore } from '@/stores/cardStore'
import { getFactionDisplay } from '@/lib/factions'
import { isResourceType } from '@/generated/constants'
import { PlaceParticles } from './PlaceParticles'

const cardSize: CSSProperties = {
  width: 'var(--card-w)',
  height: 'var(--card-h)',
}

interface FieldSlotProps {
  resource?: ResourceInstance | null
  support?: SupportInstance | HiddenSupportInstance | null
  zone: 'frontend' | 'backend' | 'support'
  index: number
  isOpponent?: boolean
  highlight?: boolean
  placed?: boolean
  hit?: boolean
  dying?: boolean
  onSlotClick?: (zone: string, index: number) => void
}

export function FieldSlot({ resource, support, zone, index, isOpponent, highlight, placed, hit, dying, onSlotClick }: FieldSlotProps) {
  const instance = zone === 'support' ? support : resource

  // Empty slot
  if (!instance) {
    return (
      <button
        onClick={() => onSlotClick?.(zone, index)}
        className={`flex items-center justify-center border border-dashed transition-all duration-300 ${
          highlight
            ? 'border-[rgba(0,200,255,0.6)] bg-[rgba(0,200,255,0.08)] shadow-[0_0_10px_rgba(0,200,255,0.15)] animate-[slot-pulse_1.5s_ease-in-out_infinite]'
            : 'border-[rgba(0,200,255,0.25)] bg-[rgba(0,200,255,0.03)]'
        }`}
        style={{
          ...cardSize,
          borderRadius: 'calc(var(--gw) * 0.013)',
          fontSize: 'calc(var(--gw) * 0.03)',
        }}
      >
        <span className="text-white/20 font-mono">
          {zone[0]?.toUpperCase()}{index + 1}
        </span>
      </button>
    )
  }

  // Support card
  if (zone === 'support') {
    const sup = instance as SupportInstance | HiddenSupportInstance
    const placeAnim = isOpponent ? 'card-place-opponent' : 'card-place'
    return (
      <div
        className="overflow-hidden flex flex-col cursor-pointer active:scale-95 transition-transform relative"
        style={{
          ...cardSize,
          borderRadius: 'calc(var(--gw) * 0.013)',
          background: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)',
          border: '1px solid rgba(100, 116, 139, 0.4)',
          boxShadow: 'inset 0 0 10px rgba(255,255,255,0.05)',
          transform: isOpponent ? 'rotate(180deg)' : undefined,
          animation: placed ? `${placeAnim} 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards` : undefined,
        }}
        onClick={() => onSlotClick?.(zone, index)}
      >
        <div
          className="flex-1 flex items-center justify-center"
          style={{ fontSize: 'calc(var(--gw) * 0.04)', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.3))' }}
        >
          {sup.faceDown ? '❓' : '🛡️'}
        </div>
        <div className="text-center" style={{ padding: '0 calc(var(--gw) * 0.005) calc(var(--gw) * 0.005)' }}>
          <div
            className="font-bold tracking-wider text-white"
            style={{ fontSize: 'calc(var(--gw) * 0.015)', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
          >
            {sup.faceDown ? 'SET' : `S#${sup.cardId}`}
          </div>
        </div>
        {/* Placement ring + particles effect */}
        {placed && (
          <>
            <span
              className="absolute pointer-events-none rounded-full border-2 border-[rgba(0,200,255,0.6)]"
              style={{ inset: '-10%', animation: 'place-ring 0.8s ease-out forwards' }}
            />
            <PlaceParticles />
          </>
        )}
      </div>
    )
  }

  // Resource card
  return <ResourceSlot res={instance as ResourceInstance} isOpponent={isOpponent} placed={placed} hit={hit} dying={dying} onSlotClick={onSlotClick} zone={zone} index={index} />
}

function ResourceSlot({ res, isOpponent, placed, hit, dying, onSlotClick, zone, index }: {
  res: ResourceInstance
  isOpponent?: boolean
  placed?: boolean
  hit?: boolean
  dying?: boolean
  onSlotClick?: (zone: string, index: number) => void
  zone: string
  index: number
}) {
  const allCards = useCardStore((s) => s.allCards)
  const def = allCards.find((c) => c.card_no === res.cardId)
  const factionInfo = getFactionDisplay(def?.faction ?? 'Neutral')
  const avPercent = res.maxAV > 0 ? (res.currentAV / res.maxAV) * 100 : 0

  const placeAnim = isOpponent ? 'card-place-opponent' : 'card-place'
  const hitAnim = isOpponent ? 'card-hit-opponent' : 'card-hit'
  const dieAnim = isOpponent ? 'card-die-opponent' : 'card-die'

  // Determine which animation takes priority: dying > hit > placed
  let animation: string | undefined
  if (dying) {
    animation = `${dieAnim} 0.8s ease-in forwards`
  } else if (hit) {
    animation = `${hitAnim} 0.4s ease-out`
  } else if (placed) {
    animation = `${placeAnim} 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`
  }

  return (
    <div
      className="overflow-hidden flex flex-col cursor-pointer active:scale-95 transition-transform relative"
      style={{
        ...cardSize,
        borderRadius: 'calc(var(--gw) * 0.013)',
        background: factionInfo.gradient,
        border: `1px solid ${factionInfo.border}`,
        boxShadow: `inset 0 0 10px rgba(255,255,255,0.08)`,
        transform: !animation && isOpponent ? 'rotate(180deg)' : undefined,
        animation,
        filter: hit ? 'brightness(2) saturate(0.5)' : undefined,
      }}
      onClick={() => onSlotClick?.(zone, index)}
    >
      {/* Cost badge */}
      <div
        className="absolute rounded-full bg-black/50 border border-white/30 flex items-center justify-center"
        style={{
          top: 'calc(var(--gw) * 0.005)',
          left: 'calc(var(--gw) * 0.005)',
          width: 'calc(var(--gw) * 0.035)',
          height: 'calc(var(--gw) * 0.035)',
        }}
      >
        <span className="font-black text-white" style={{ fontSize: 'calc(var(--gw) * 0.018)' }}>
          {def?.stats.deploy_cost ?? '?'}
        </span>
      </div>

      {/* Rank badge */}
      <div className="absolute" style={{ top: 'calc(var(--gw) * 0.005)', right: 'calc(var(--gw) * 0.01)' }}>
        <span className="font-bold text-white/60 uppercase" style={{ fontSize: 'calc(var(--gw) * 0.018)' }}>
          {res.rank[0]}
        </span>
      </div>

      {/* Icon area */}
      <div
        className="flex-1 flex items-center justify-center"
        style={{ fontSize: 'calc(var(--gw) * 0.04)', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.3))' }}
      >
        {def && isResourceType(def.card_type) ? '🖥️' : '⚡'}
      </div>

      {/* Card name */}
      <div className="text-center" style={{ padding: '0 calc(var(--gw) * 0.005)' }}>
        <div
          className="font-bold tracking-wider text-white truncate"
          style={{ fontSize: 'calc(var(--gw) * 0.013)', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
        >
          {def?.card_name ?? `#${res.cardId}`}
        </div>
      </div>

      {/* Stats area */}
      <div style={{ padding: 'calc(var(--gw) * 0.005) calc(var(--gw) * 0.01)' }}>
        <div className="flex justify-between font-bold" style={{ fontSize: 'calc(var(--gw) * 0.015)' }}>
          <span style={{ color: '#ff6b6b' }}>TP{res.currentTP}</span>
          <span style={{ color: '#69db7c' }}>{res.currentAV}/{res.maxAV}</span>
        </div>
        {/* AV bar */}
        <div className="bg-black/30 rounded-full overflow-hidden" style={{ height: 'calc(var(--gw) * 0.005)', marginTop: '1px' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${avPercent}%`, background: '#69db7c' }}
          />
        </div>
      </div>

      {/* Placement ring + particles effect */}
      {placed && (
        <>
          <span
            className="absolute pointer-events-none rounded-full border-2 border-[rgba(0,200,255,0.6)]"
            style={{ inset: '-10%', animation: 'place-ring 0.8s ease-out forwards' }}
          />
          <PlaceParticles />
        </>
      )}

      {/* Opponent overlay tint */}
      {isOpponent && (
        <div className="absolute inset-0 bg-red-900/10 pointer-events-none" style={{ borderRadius: 'calc(var(--gw) * 0.013)' }} />
      )}
    </div>
  )
}
