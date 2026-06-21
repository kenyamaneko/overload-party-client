import { useState } from 'react'
import type { CardDefinition } from '@kenyamaneko/overload-party-api-card'
import { CardSVG } from './CardSVG'
import { CardEffectModal } from './CardEffectModal'
import { toCardSVGData } from './cardUtils'

interface CardDetailOverlayProps {
  card: CardDefinition
  ownedCount?: number
  onClose: () => void
}

/**
 * Full-screen overlay that shows a card in large SVG format.
 * Tapping the card opens the effect detail modal.
 *
 * Both the battle screen (long-press) and card list page use this component
 * to guarantee identical layout.
 */
export function CardDetailOverlay({ card, onClose }: CardDetailOverlayProps) {
  const [isEffectVisible, setIsEffectVisible] = useState(false)
  const svgData = toCardSVGData(card)

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div
        className="relative z-10 w-[90%] max-w-[320px]"
        onClick={(e) => e.stopPropagation()}
      >
        <CardSVG card={svgData} width={320} onClick={() => setIsEffectVisible(true)} />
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
          {'\u2715'}
        </button>
      </div>

      {isEffectVisible && (
        <CardEffectModal card={svgData} onClose={() => setIsEffectVisible(false)} />
      )}
    </div>
  )
}
