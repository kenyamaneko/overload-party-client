import { motion } from 'framer-motion'
import { getCardImageUrl } from '@/lib/assets/cardImage'
import { getFactionDisplay } from '@/lib/factions'
import type { CardDefinition } from '@/types/card'

interface Props {
  card: CardDefinition
  count: number
  addable: boolean
  dimmed: boolean
  onTap: (cardId: string) => void
}

export function DeckCardItem({ card, count, addable, dimmed, onTap }: Props) {
  const { border } = getFactionDisplay(card.faction)

  return (
    <motion.button
      whileTap={addable ? { scale: 0.95 } : undefined}
      onClick={() => addable && onTap(card.card_id)}
      disabled={!addable && count === 0}
      className={`relative aspect-[3/4] rounded overflow-hidden transition-opacity ${
        dimmed ? 'opacity-25' : 'opacity-100'
      }`}
      style={{ border: `2px solid ${border}` }}
    >
      <img
        src={getCardImageUrl(card.card_id)}
        alt={card.card_name}
        className="w-full h-full object-cover"
        draggable={false}
        loading="lazy"
      />
      {count > 0 && (
        <div className="absolute bottom-0 right-0 w-[14px] h-[14px] bg-op-accent flex items-center justify-center">
          <span className="text-[9px] font-extrabold text-op-bg-dark leading-none">
            {count}
          </span>
        </div>
      )}
      {!addable && count > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
          <span className="text-[8px] font-bold text-op-yellow">MAX</span>
        </div>
      )}
    </motion.button>
  )
}
