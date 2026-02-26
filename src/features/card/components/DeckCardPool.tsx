import { motion } from 'framer-motion'
import { useCardStore } from '@/stores/cardStore'
import { restrictionCopyCount, type Restriction } from '@/generated/constants'

interface DeckCardPoolProps {
  onAdd: (cardNo: number) => void
  cardCountInDeck: (cardNo: number) => number
  deckFull: boolean
}

const factionStripe: Record<string, string> = {
  sws: 'border-l-faction-sws',
  aozora: 'border-l-faction-aozora',
  guruguru: 'border-l-faction-guruguru',
  miracle: 'border-l-faction-miracle',
  neutral: 'border-l-op-text/30',
}

export function DeckCardPool({ onAdd, cardCountInDeck, deckFull }: DeckCardPoolProps) {
  const allCards = useCardStore((s) => s.allCards)
  const ownedCount = useCardStore((s) => s.ownedCount)

  // Only show owned cards
  const ownedCards = allCards.filter((c) => ownedCount(c.card_no) > 0)

  return (
    <div className="space-y-1 overflow-y-auto max-h-[40vh]">
      {ownedCards.map((card) => {
        const owned = ownedCount(card.card_no)
        const inDeck = cardCountInDeck(card.card_no)
        const maxCopies = restrictionCopyCount(card.restriction as Restriction)
        const canAdd = !deckFull && inDeck < owned && inDeck < maxCopies

        return (
          <motion.button
            key={card.card_no}
            whileTap={canAdd ? { scale: 0.97 } : undefined}
            onClick={() => canAdd && onAdd(card.card_no)}
            disabled={!canAdd}
            className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded border-l-3 transition-opacity ${
              factionStripe[card.faction] ?? 'border-l-op-text/30'
            } ${canAdd ? 'opacity-100 hover:bg-op-bg-dark' : 'opacity-30'}`}
          >
            <span className="text-xs text-op-text/40 w-6">#{card.card_no}</span>
            <span className="text-xs text-op-text flex-1 truncate">{card.card_name}</span>
            <span className="text-[10px] text-op-text/50">C{card.stats.deploy_cost}</span>
            <span className="text-[10px] text-op-accent">{inDeck}/{owned}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
