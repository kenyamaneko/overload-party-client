import { useRef, type CSSProperties } from 'react'
import type { DeployedResource, DeployedSupport, HiddenDeployedSupport } from '@/types/game'
import { useCardStore } from '@/stores/cardStore'
import { getFactionDisplay } from '@/lib/factions'
import { CardBack } from '@/components/card'
import { CardSVG } from '@/components/card/CardSVG'
import { toCardSVGData, overrideWithDeployed } from '@/components/card/cardUtils'
import { mixHexColor, mixBorderColor } from '@/components/card/colorUtils'
import { PlaceParticles } from './PlaceParticles'

const cardSize: CSSProperties = {
  width: 'var(--card-w)',
  height: 'var(--card-h)',
}

interface FieldSlotProps {
  resource?: DeployedResource | null
  support?: DeployedSupport | HiddenDeployedSupport | null
  zone: 'frontend' | 'backend' | 'support'
  index: number
  isOpponent?: boolean
  isHighlighted?: boolean
  isPlaced?: boolean
  isHit?: boolean
  isDying?: boolean
  canAttack?: boolean
  isSelected?: boolean
  isFlipping?: boolean
  onSlotClick?: (zone: string, index: number) => void
  onLongPress?: (cardId: string) => void
}

/** FieldSlot はバトルフィールドの個別スロットを表示します */
export function FieldSlot({ resource, support, zone, index, isOpponent, isHighlighted, isPlaced, isHit, isDying, canAttack, isSelected, isFlipping, onSlotClick, onLongPress }: FieldSlotProps) {
  const instance = zone === 'support' ? support : resource

  // Empty slot
  if (!instance) {
    return (
      <button
        onClick={() => onSlotClick?.(zone, index)}
        className={`relative clip-sm flex items-center justify-center transition-all duration-300 ${
          isSelected
            ? 'bg-[rgba(100,180,255,0.12)] shadow-[0_0_12px_rgba(100,180,255,0.5)] animate-[select-glow_1s_ease-in-out_infinite]'
            : isHighlighted
              ? 'bg-[rgba(0,200,255,0.08)] shadow-[0_0_10px_rgba(0,200,255,0.15)] animate-[slot-pulse_1.5s_ease-in-out_infinite]'
              : 'bg-[rgba(0,200,255,0.03)]'
        }`}
        style={{
          ...cardSize,
          fontSize: 'calc(var(--gw) * 0.03)',
        }}
      >
        <div className={`absolute inset-0 clip-sm pointer-events-none transition-all duration-300 ${
          isSelected
            ? 'border border-[rgba(100,180,255,0.8)]'
            : isHighlighted
              ? 'border border-dashed border-[rgba(0,200,255,0.6)]'
              : 'border border-dashed border-[rgba(0,200,255,0.25)]'
        }`} />
        <span className="text-white/20 font-mono">
          {zone[0]?.toUpperCase()}{index + 1}
        </span>
      </button>
    )
  }

  // Support card
  if (zone === 'support') {
    const sup = instance as DeployedSupport | HiddenDeployedSupport
    const placeAnim = isOpponent ? 'card-place-opponent' : 'card-place'

    // Face-down: show CardBack
    // DeployedSupport uses faceUp (inverted); HiddenDeployedSupport uses faceDown
    const isFaceDown = 'faceUp' in sup ? !sup.faceUp : sup.faceDown
    if (isFaceDown) {
      return (
        <div
          data-instance-id={sup.instanceID}
          className="relative cursor-pointer active:scale-95 transition-transform"
          style={{
            ...cardSize,
            transform: isOpponent ? 'rotate(180deg)' : undefined,
            animation: isPlaced ? `${placeAnim} 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards` : undefined,
          }}
          onClick={() => onSlotClick?.(zone, index)}
        >
          <CardBack size="sm" className="w-full h-full" />
          {isPlaced && (
            <>
              <span
                className="absolute pointer-events-none rounded-full border-2 border-[rgba(0,200,255,0.6)]"
                style={{ inset: '-10%', animation: 'place-ring 0.3s ease-out forwards' }}
              />
              <PlaceParticles />
            </>
          )}
        </div>
      )
    }

    // Face-up support card (with optional flip animation)
    const neutralTheme = getFactionDisplay('Neutral').theme
    const borderColor = mixBorderColor(neutralTheme.primary, 0.25)
    const titlebarBg = mixHexColor(neutralTheme.primary, neutralTheme.surface, 0.08)

    const faceUpContent = (
      <div
        className="clip-sm overflow-hidden flex flex-col w-full h-full"
        style={{
          background: neutralTheme.bg,
          border: `1px solid ${borderColor}`,
          backfaceVisibility: isFlipping ? 'hidden' : undefined,
        }}
      >
        {/* Titlebar */}
        <div
          className="flex items-center justify-between shrink-0"
          style={{
            padding: '0 calc(var(--gw) * 0.012)',
            height: 'calc(var(--gw) * 0.028)',
            background: titlebarBg,
            borderBottom: `1px solid ${neutralTheme.border}`,
          }}
        >
          <div className="flex" style={{ gap: 'calc(var(--gw) * 0.004)' }}>
            <span style={{ width: 'calc(var(--gw) * 0.008)', height: 'calc(var(--gw) * 0.008)', borderRadius: '50%', background: '#ff5f57', display: 'block' }} />
            <span style={{ width: 'calc(var(--gw) * 0.008)', height: 'calc(var(--gw) * 0.008)', borderRadius: '50%', background: '#ffbd2e', display: 'block' }} />
            <span style={{ width: 'calc(var(--gw) * 0.008)', height: 'calc(var(--gw) * 0.008)', borderRadius: '50%', background: '#28c840', display: 'block' }} />
          </div>
          <span className="font-mono" style={{ fontSize: 'calc(var(--gw) * 0.012)', color: neutralTheme.secondary, opacity: 0.5 }}>
            S{index + 1}
          </span>
        </div>

        <div
          className="flex-1 flex items-center justify-center"
          style={{ fontSize: 'calc(var(--gw) * 0.04)', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.3))' }}
        >
          🛡️
        </div>
        <div className="text-center" style={{ padding: '0 calc(var(--gw) * 0.005) calc(var(--gw) * 0.005)' }}>
          <div
            className="font-bold tracking-wider text-white"
            style={{ fontSize: 'calc(var(--gw) * 0.015)', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
          >
            S#{sup.cardID ?? '?'}
          </div>
        </div>
      </div>
    )

    // Flip animation: 3D perspective container with back and front faces
    if (isFlipping) {
      return (
        <div
          data-instance-id={sup.instanceID}
          className="relative cursor-pointer active:scale-95 transition-transform"
          style={{
            ...cardSize,
            perspective: 800,
            transform: isOpponent ? 'rotate(180deg)' : undefined,
          }}
          onClick={() => onSlotClick?.(zone, index)}
        >
          <div
            className="relative w-full h-full"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Back face (CardBack) — flips away */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                animation: 'card-flip-back 0.2s ease-in-out forwards',
              }}
            >
              <CardBack size="sm" className="w-full h-full" />
            </div>
            {/* Front face (support card) — flips in */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                animation: 'card-flip-front 0.2s ease-in-out forwards',
              }}
            >
              {faceUpContent}
            </div>
          </div>
        </div>
      )
    }

    return (
      <div
        data-instance-id={sup.instanceID}
        className="cursor-pointer active:scale-95 transition-transform relative"
        style={{
          ...cardSize,
          transform: isOpponent ? 'rotate(180deg)' : undefined,
          animation: isPlaced ? `${placeAnim} 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards` : undefined,
        }}
        onClick={() => onSlotClick?.(zone, index)}
      >
        {faceUpContent}
        {/* Placement ring + particles effect */}
        {isPlaced && (
          <>
            <span
              className="absolute pointer-events-none rounded-full border-2 border-[rgba(0,200,255,0.6)]"
              style={{ inset: '-10%', animation: 'place-ring 0.3s ease-out forwards' }}
            />
            <PlaceParticles />
          </>
        )}
      </div>
    )
  }

  // Resource card
  return <ResourceSlot res={instance as DeployedResource} isOpponent={isOpponent} isPlaced={isPlaced} isHit={isHit} isDying={isDying} canAttack={canAttack} isSelected={isSelected} onSlotClick={onSlotClick} onLongPress={onLongPress} zone={zone} index={index} />
}

function ResourceSlot({ res, isOpponent, isPlaced, isHit, isDying, canAttack, isSelected, onSlotClick, onLongPress, zone, index }: {
  res: DeployedResource
  isOpponent?: boolean
  isPlaced?: boolean
  isHit?: boolean
  isDying?: boolean
  canAttack?: boolean
  isSelected?: boolean
  onSlotClick?: (zone: string, index: number) => void
  onLongPress?: (cardId: string) => void
  zone: string
  index: number
}) {
  const allCards = useCardStore((s) => s.allCards)
  const longPressRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const didLongPress = useRef(false)

  // Face-down resource: show CardBack
  if (!res.faceUp) {
    const placeAnim = isOpponent ? 'card-place-opponent' : 'card-place'
    return (
      <div
        data-instance-id={res.instanceID}
        className="relative cursor-pointer active:scale-95 transition-transform"
        style={{
          ...cardSize,
          transform: isOpponent ? 'rotate(180deg)' : undefined,
          animation: isPlaced ? `${placeAnim} 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards` : undefined,
        }}
        onClick={() => onSlotClick?.(zone, index)}
      >
        <CardBack size="sm" className="w-full h-full" />
        {isPlaced && (
          <>
            <span
              className="absolute pointer-events-none rounded-full border-2 border-[rgba(0,200,255,0.6)]"
              style={{ inset: '-10%', animation: 'place-ring 0.3s ease-out forwards' }}
            />
            <PlaceParticles />
          </>
        )}
      </div>
    )
  }

  const def = allCards.find((c) => c.card_id === res.cardID)
  const factionInfo = getFactionDisplay(def?.faction ?? 'Neutral')
  const { theme } = factionInfo
  const borderColor = mixBorderColor(theme.primary, 0.25)

  const handlePointerDown = () => {
    didLongPress.current = false
    longPressRef.current = setTimeout(() => {
      didLongPress.current = true
      onLongPress?.(res.cardID)
    }, 500)
  }
  const handlePointerUp = () => {
    if (longPressRef.current) {
      clearTimeout(longPressRef.current)
      longPressRef.current = null
    }
  }
  const handleClick = () => {
    if (didLongPress.current) return
    onSlotClick?.(zone, index)
  }

  const placeAnim = isOpponent ? 'card-place-opponent' : 'card-place'
  const hitAnim = isOpponent ? 'card-hit-opponent' : 'card-hit'
  const dieAnim = isOpponent ? 'card-die-opponent' : 'card-die'

  let animation: string | undefined
  if (isDying) {
    animation = `${dieAnim} 0.3s ease-in forwards`
  } else if (isHit) {
    animation = `${hitAnim} 0.15s ease-out`
  } else if (isPlaced) {
    animation = `${placeAnim} 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`
  }

  return (
    <div data-instance-id={res.instanceID} className="relative">
      {/* Main card */}
      <div
        className="clip-sm overflow-hidden flex flex-col cursor-pointer active:scale-95 transition-transform relative"
        style={{
          ...cardSize,
          background: theme.bg,
          border: `1px solid ${borderColor}`,
          transform: isOpponent ? 'rotate(180deg)' : undefined,
          animation,
          filter: isHit ? 'brightness(2) saturate(0.5)' : undefined,
        }}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <CardSVG
          card={def ? overrideWithDeployed(toCardSVGData(def), res) : { id: res.cardID, name: '?', label: '?', faction: 'Neutral', resizable: false, elastic: false, effects: [{ title: null, body: '\u2014' }] }}
          artNo={res.artNo}
          style={{ width: '100%', height: '100%' }}
        />

        {/* Selected attacker glow (blue) */}
        {isSelected && (
          <div
            className="absolute inset-0 clip-sm pointer-events-none animate-[select-glow_1s_ease-in-out_infinite] border-2 border-[rgba(100,180,255,0.8)]"
            style={{
              boxShadow: '0 0 12px rgba(100, 180, 255, 0.5), inset 0 0 8px rgba(100, 180, 255, 0.2)',
            }}
          />
        )}

        {/* Attackable / attachable target glow (red) */}
        {canAttack && !isSelected && (
          <div
            className="absolute inset-0 clip-sm pointer-events-none animate-[attack-ready_1.2s_ease-in-out_infinite] border-2 border-[rgba(255,80,80,0.7)]"
            style={{
              boxShadow: '0 0 8px rgba(255, 80, 80, 0.4), inset 0 0 8px rgba(255, 80, 80, 0.15)',
            }}
          />
        )}

        {/* Opponent overlay tint */}
        {isOpponent && (
          <div className="absolute inset-0 clip-sm bg-red-900/10 pointer-events-none" />
        )}
      </div>

      {/* Placement ring + particles (outside overflow-hidden so they aren't clipped) */}
      {isPlaced && (
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 4 }}>
          <span
            className="absolute pointer-events-none rounded-full border-2 border-[rgba(0,200,255,0.6)]"
            style={{ inset: '-10%', animation: 'place-ring 0.3s ease-out forwards' }}
          />
          <PlaceParticles />
        </div>
      )}
    </div>
  )
}
