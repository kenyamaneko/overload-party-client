import { motion } from 'framer-motion'
import { getFactionDisplay } from '@/lib/factions'
import type { CardDefinition } from '@kenyamaneko/overload-party-api-card'
import { CardSVG } from '@/components/card/CardSVG'
import { toCardSVGData } from '@/components/card/cardUtils'

interface Props {
  card: CardDefinition
  count: number
  canAdd: boolean
  isDimmed: boolean
  onTap: (cardId: string) => void
}

/** DeckCardItem はデッキ編集画面の個別カード項目を表示します */
export function DeckCardItem({ card, count, canAdd, isDimmed, onTap }: Props) {
  const { border } = getFactionDisplay(card.faction)

  return (
    <motion.button
      whileTap={canAdd ? { scale: 0.95 } : undefined}
      onClick={() => canAdd && onTap(card.card_id)}
      disabled={!canAdd && count === 0}
      className={`relative rounded overflow-hidden transition-opacity ${
        isDimmed ? 'opacity-25' : 'opacity-100'
      }`}
      style={{ border: `2px solid ${border}` }}
    >
      <CardSVG card={toCardSVGData(card)} />
      {count > 0 && (
        <div className="absolute bottom-0 right-0 w-[14px] h-[14px] bg-op-accent flex items-center justify-center">
          <span className="text-[9px] font-extrabold text-op-bg-dark leading-none">
            {count}
          </span>
        </div>
      )}
      {!canAdd && count > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
          <span className="text-[8px] font-bold text-op-yellow">MAX</span>
        </div>
      )}
    </motion.button>
  )
}
