import { useRef, type CSSProperties } from 'react'
import type { ResourceInstance, SupportInstance, HiddenSupportInstance } from '@/types/game'
import { useCardStore } from '@/stores/cardStore'
import { getFactionDisplay } from '@/lib/factions'
import { FieldCard, CardBack } from '@/components/card'
import { mixHexColor, mixBorderColor } from '@/components/card/colorUtils'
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
  canAttack?: boolean
  isSelected?: boolean
  flipping?: boolean
  onSlotClick?: (zone: string, index: number) => void
  onLongPress?: (cardId: number) => void
}

export function FieldSlot({ resource, support, zone, index, isOpponent, highlight, placed, hit, dying, canAttack, isSelected, flipping, onSlotClick, onLongPress }: FieldSlotProps) {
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

    // Face-down: show CardBack
    if (sup.faceDown) {
      return (
        <div
          className="relative cursor-pointer active:scale-95 transition-transform"
          style={{
            ...cardSize,
            transform: isOpponent ? 'rotate(180deg)' : undefined,
            animation: placed ? `${placeAnim} 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards` : undefined,
          }}
          onClick={() => onSlotClick?.(zone, index)}
        >
          <CardBack size="sm" className="w-full h-full" />
          {placed && (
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
        className="overflow-hidden flex flex-col w-full h-full"
        style={{
          borderRadius: 'calc(var(--gw) * 0.013)',
          background: neutralTheme.bg,
          border: `1px solid ${borderColor}`,
          backfaceVisibility: flipping ? 'hidden' : undefined,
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
            S#{sup.cardId}
          </div>
        </div>
      </div>
    )

    // Flip animation: 3D perspective container with back and front faces
    if (flipping) {
      return (
        <div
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
        className="cursor-pointer active:scale-95 transition-transform relative"
        style={{
          ...cardSize,
          transform: isOpponent ? 'rotate(180deg)' : undefined,
          animation: placed ? `${placeAnim} 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards` : undefined,
        }}
        onClick={() => onSlotClick?.(zone, index)}
      >
        {faceUpContent}
        {/* Placement ring + particles effect */}
        {placed && (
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
  return <ResourceSlot res={instance as ResourceInstance} isOpponent={isOpponent} placed={placed} hit={hit} dying={dying} canAttack={canAttack} isSelected={isSelected} onSlotClick={onSlotClick} onLongPress={onLongPress} zone={zone} index={index} />
}

const MAX_ATTACHMENTS = 2

function ResourceSlot({ res, isOpponent, placed, hit, dying, canAttack, isSelected, onSlotClick, onLongPress, zone, index }: {
  res: ResourceInstance
  isOpponent?: boolean
  placed?: boolean
  hit?: boolean
  dying?: boolean
  canAttack?: boolean
  isSelected?: boolean
  onSlotClick?: (zone: string, index: number) => void
  onLongPress?: (cardId: number) => void
  zone: string
  index: number
}) {
  // Face-down resource: show CardBack
  if (res.faceDown) {
    const placeAnim = isOpponent ? 'card-place-opponent' : 'card-place'
    return (
      <div
        className="relative cursor-pointer active:scale-95 transition-transform"
        style={{
          ...cardSize,
          transform: isOpponent ? 'rotate(180deg)' : undefined,
          animation: placed ? `${placeAnim} 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards` : undefined,
        }}
        onClick={() => onSlotClick?.(zone, index)}
      >
        <CardBack size="sm" className="w-full h-full" />
        {placed && (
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

  const allCards = useCardStore((s) => s.allCards)
  const def = allCards.find((c) => c.card_no === res.cardId)
  const factionInfo = getFactionDisplay(def?.faction ?? 'Neutral')
  const { theme } = factionInfo
  const borderColor = mixBorderColor(theme.primary, 0.25)

  const longPressRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const didLongPress = useRef(false)

  const handlePointerDown = () => {
    didLongPress.current = false
    longPressRef.current = setTimeout(() => {
      didLongPress.current = true
      onLongPress?.(res.cardId)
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

  // Determine which animation takes priority: dying > hit > placed
  let animation: string | undefined
  if (dying) {
    animation = `${dieAnim} 0.3s ease-in forwards`
  } else if (hit) {
    animation = `${hitAnim} 0.15s ease-out`
  } else if (placed) {
    animation = `${placeAnim} 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`
  }

  const attachCount = res.attachments?.length ?? 0

  return (
    <div
      style={{
        position: 'relative',
        // Extra bottom space for attachment slots to peek out
        paddingBottom: attachCount > 0 ? 'calc(var(--gw) * 0.025)' : undefined,
      }}
    >
      {/* Attachment badge */}
      {attachCount > 0 && (
        <div
          data-testid="attach-badge"
          className="absolute pointer-events-none font-mono"
          style={{
            top: 'calc(var(--gw) * -0.008)',
            right: 'calc(var(--gw) * -0.008)',
            zIndex: 10,
            width: 'calc(var(--gw) * 0.035)',
            height: 'calc(var(--gw) * 0.035)',
            borderRadius: 'calc(var(--gw) * 0.008)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 'calc(var(--gw) * 0.018)',
            fontWeight: 800,
            background: attachCount >= MAX_ATTACHMENTS
              ? 'rgba(255,145,0,0.12)'
              : 'rgba(100,181,246,0.12)',
            border: `1px solid ${attachCount >= MAX_ATTACHMENTS
              ? 'rgba(255,145,0,0.25)'
              : 'rgba(100,181,246,0.25)'}`,
            color: attachCount >= MAX_ATTACHMENTS ? '#ff9100' : '#64b5f6',
          }}
        >
          {attachCount}/{MAX_ATTACHMENTS}
        </div>
      )}

      {/* Attachment slots behind the main card */}
      {Array.from({ length: MAX_ATTACHMENTS }, (_, slotIdx) => {
        const att = res.attachments?.[slotIdx]
        const attDef = att ? allCards.find((c) => c.card_no === att.cardId) : null
        const attFaction = attDef ? getFactionDisplay(attDef.faction ?? 'Neutral') : null

        return (
          <div
            key={`attach-${slotIdx}`}
            className="absolute"
            style={{
              width: 'var(--card-w)',
              height: 'var(--card-h)',
              borderRadius: 'calc(var(--gw) * 0.013)',
              left: 0,
              // Slot 1 peeks out more, slot 2 less
              top: `calc(var(--gw) * ${slotIdx === 0 ? 0.02 : 0.01})`,
              zIndex: slotIdx + 1,
              overflow: 'hidden',
              ...(att && attFaction ? {
                background: attFaction.theme.bg,
                border: `1px solid ${mixBorderColor(attFaction.theme.primary, 0.2)}`,
              } : {
                border: '1px dashed rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.01)',
              }),
            }}
          >
            {att && attDef && attFaction && (
              <>
                {/* Accent stripe */}
                <div
                  className="absolute"
                  style={{
                    bottom: 'calc(var(--gw) * 0.04)',
                    left: 0,
                    right: 0,
                    height: 2,
                    background: `linear-gradient(90deg, transparent, ${attFaction.theme.primary}, transparent)`,
                    opacity: 0.4,
                  }}
                />
                {/* Peek label at bottom */}
                <div
                  className="absolute flex items-center"
                  style={{
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: 'calc(var(--gw) * 0.003) calc(var(--gw) * 0.008)',
                    gap: 'calc(var(--gw) * 0.005)',
                    background: `linear-gradient(0deg, ${attFaction.theme.bg} 60%, transparent)`,
                  }}
                >
                  <span style={{ fontSize: 'calc(var(--gw) * 0.015)' }}>
                    📎
                  </span>
                  <span
                    className="font-bold truncate"
                    style={{
                      fontFamily: "'Noto Sans JP', sans-serif",
                      fontSize: 'calc(var(--gw) * 0.012)',
                      color: attFaction.theme.secondary,
                    }}
                  >
                    {attDef.card_name}
                  </span>
                </div>
              </>
            )}
          </div>
        )
      })}

      {/* Main card (on top of attachment slots) */}
      <div
        className="overflow-hidden flex flex-col cursor-pointer active:scale-95 transition-transform relative"
        style={{
          ...cardSize,
          borderRadius: 'calc(var(--gw) * 0.013)',
          background: theme.bg,
          border: `1px solid ${borderColor}`,
          transform: isOpponent ? 'rotate(180deg)' : undefined,
          animation,
          filter: hit ? 'brightness(2) saturate(0.5)' : undefined,
          zIndex: 3,
        }}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <FieldCard
          cardDef={def}
          resource={res}
          faction={def?.faction ?? 'Neutral'}
          theme={theme}
        />

        {/* Selected attacker glow (blue) */}
        {isSelected && (
          <div
            className="absolute inset-0 pointer-events-none animate-[select-glow_1s_ease-in-out_infinite]"
            style={{
              borderRadius: 'calc(var(--gw) * 0.013)',
              border: '2px solid rgba(100, 180, 255, 0.8)',
              boxShadow: '0 0 12px rgba(100, 180, 255, 0.5), inset 0 0 8px rgba(100, 180, 255, 0.2)',
            }}
          />
        )}

        {/* Attackable / attachable target glow (red) */}
        {canAttack && !isSelected && (
          <div
            className="absolute inset-0 pointer-events-none animate-[attack-ready_1.2s_ease-in-out_infinite]"
            style={{
              borderRadius: 'calc(var(--gw) * 0.013)',
              border: '2px solid rgba(255, 80, 80, 0.7)',
              boxShadow: '0 0 8px rgba(255, 80, 80, 0.4), inset 0 0 8px rgba(255, 80, 80, 0.15)',
            }}
          />
        )}

        {/* Opponent overlay tint */}
        {isOpponent && (
          <div className="absolute inset-0 bg-red-900/10 pointer-events-none" style={{ borderRadius: 'calc(var(--gw) * 0.013)' }} />
        )}
      </div>

      {/* Placement ring + particles (outside overflow-hidden so they aren't clipped) */}
      {placed && (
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
