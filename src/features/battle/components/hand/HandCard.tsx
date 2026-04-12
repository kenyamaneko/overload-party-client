import { useRef } from 'react'
import type { UndeployedCard } from '@/types/game'
import { useCardStore } from '@/stores/cardStore'
import { CardSVG } from '@/components/card/CardSVG'
import { toCardSVGData } from '@/components/card/cardUtils'

interface HandCardProps {
  card: UndeployedCard
  isSelected: boolean
  isActionable: boolean
  onSelect: (instanceId: string) => void
  onLongPress?: (instanceId: string) => void
}

/** HandCard は手札の個別カードを表示します */
export function HandCard({ card, isSelected, isActionable, onSelect, onLongPress }: HandCardProps) {
  const allCards = useCardStore((s) => s.allCards)
  const def = allCards.find((c) => c.card_id === card.cardID)
  if (!def) return null

  const longPressTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const didLongPress = useRef(false)

  const handlePointerDown = () => {
    didLongPress.current = false
    longPressTimer.current = setTimeout(() => {
      didLongPress.current = true
      onLongPress?.(card.instanceID)
    }, 500)
  }
  const handlePointerUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = undefined
    }
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (didLongPress.current) return
    onSelect(card.instanceID)
  }

  const glowShadow = isSelected
    ? '0 0 15px rgba(0, 200, 255, 0.6), 0 5px 20px rgba(0,0,0,0.5)'
    : isActionable
      ? '0 0 8px rgba(100, 255, 180, 0.3), 0 3px 12px rgba(0,0,0,0.4)'
      : undefined

  return (
    <button
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative transition-[filter,box-shadow] duration-300"
      style={{
        width: 'var(--card-w)',
        height: 'var(--card-h)',
        borderRadius: 'calc(var(--gw) * 0.013)',
        filter: isSelected ? 'brightness(1.2)' : undefined,
        boxShadow: glowShadow,
      }}
    >
      {/* Selection glow ring */}
      {isSelected && (
        <span
          className="absolute pointer-events-none animate-[select-glow_1s_ease-in-out_infinite]"
          style={{
            inset: 'calc(var(--gw) * -0.005)',
            borderRadius: 'calc(var(--gw) * 0.015)',
            border: '1px solid rgba(0,200,255,0.8)',
          }}
        />
      )}

      {/* Actionable border (subtle green) — only when not selected */}
      {isActionable && !isSelected && (
        <span
          className="absolute pointer-events-none"
          style={{
            inset: 'calc(var(--gw) * -0.003)',
            borderRadius: 'calc(var(--gw) * 0.015)',
            border: '1px solid rgba(100, 255, 180, 0.4)',
          }}
        />
      )}

      <CardSVG card={toCardSVGData(def)} artNo={card.artNo} style={{ width: '100%', height: '100%' }} />
    </button>
  )
}
