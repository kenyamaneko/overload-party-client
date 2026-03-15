import type { CardDefinition } from '@/types/card'
import { CardDetailView } from './CardDetailView'

interface CardDetailOverlayProps {
  card: CardDefinition
  ownedCount?: number
  onClose: () => void
}

/**
 * Full-screen overlay that shows a card detail view at a consistent size.
 *
 * This is the single source of truth for card detail display sizing.
 * Both the battle screen (long-press) and card list page use this component
 * to guarantee identical layout.
 */
export function CardDetailOverlay({ card, ownedCount, onClose }: CardDetailOverlayProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div
        className="relative z-10 w-[90%]"
        onClick={(e) => e.stopPropagation()}
      >
        <CardDetailView card={card} ownedCount={ownedCount} />
        <button
          onClick={onClose}
          className="absolute font-mono font-bold"
          style={{
            top: 'calc(var(--gw) * -0.04)',
            right: 'calc(var(--gw) * -0.02)',
            fontSize: 'calc(var(--gw) * 0.03)',
            color: 'rgba(255,255,255,0.5)',
            background: 'rgba(0,0,0,0.5)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '50%',
            width: 'calc(var(--gw) * 0.06)',
            height: 'calc(var(--gw) * 0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ✕
        </button>
      </div>
    </div>
  )
}
