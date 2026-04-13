import { motion } from 'framer-motion'
import { useCardStore } from '@/stores/cardStore'
import { type Restriction } from '@kenyamaneko/overload-party-game-design-constants'
import { restrictionCopyCount } from '@/features/card/restriction'

interface DeckCardPoolProps {
  onAdd: (cardId: string) => void
  cardCountInDeck: (cardId: string) => number
  deckFull: boolean
}

const factionStripe: Record<string, string> = {
  SHE: 'border-l-faction-she',
  Tenki: 'border-l-faction-tenki',
  Sugar: 'border-l-faction-sugar',
  Tuners: 'border-l-faction-tuners',
  Neutral: 'border-l-op-text/30',
}

/** DeckCardPool はデッキ編集時のカードプールを表示します */
export function DeckCardPool({ onAdd, cardCountInDeck, deckFull }: DeckCardPoolProps) {
  const ownedCards = useCardStore((s) => s.ownedCards)

  return (
    <div className="space-y-1 overflow-y-auto max-h-[40vh]">
      {ownedCards.map((card) => {
        const inDeck = cardCountInDeck(card.card_id)
        const maxCopies = restrictionCopyCount(card.restriction as Restriction)
        const canAdd = !deckFull && inDeck < card.count && inDeck < maxCopies

        return (
          <motion.button
            key={card.card_id}
            whileTap={canAdd ? { scale: 0.97 } : undefined}
            onClick={() => canAdd && onAdd(card.card_id)}
            disabled={!canAdd}
            className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded border-l-3 transition-opacity ${
              factionStripe[card.faction] ?? 'border-l-op-text/30'
            } ${canAdd ? 'opacity-100 hover:bg-op-bg-dark' : 'opacity-30'}`}
          >
            <span className="text-xs text-op-text/40 w-6">{card.card_id}</span>
            <span className="text-xs text-op-text flex-1 truncate">
              {card.card_name}
              {card.resource_label && <span className="text-op-text/40 ml-1">{card.resource_label}</span>}
            </span>
            <span className="text-[10px] text-op-text/50">C{card.deploy_turns}</span>
            <span className="text-[10px] text-op-accent">{inDeck}/{card.count}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
