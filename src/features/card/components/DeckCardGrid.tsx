import { LoadingSpinner } from '@/components'
import { DeckCardItem } from './DeckCardItem'
import type { CardDefinition } from '@kenyamaneko/overload-party-api-card'

interface Props {
  cards: CardDefinition[]
  isLoading: boolean
  isFull: boolean
  countInDeck: (cardId: string) => number
  canAdd: (cardId: string) => boolean
  onCardTap: (cardId: string) => void
}

/** DeckCardGrid はデッキ内カードのグリッド表示を行います */
export function DeckCardGrid({
  cards,
  isLoading,
  isFull,
  countInDeck,
  canAdd,
  onCardTap,
}: Props) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <LoadingSpinner />
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <p className="text-center text-op-text/30 py-10 text-xs">
        カードが見つかりません
      </p>
    )
  }

  return (
    <div className="grid grid-cols-4 gap-1 p-2">
      {cards.map((card) => {
        const count = countInDeck(card.card_id)
        const addable = canAdd(card.card_id)
        const isDimmed = isFull && count === 0
        return (
          <DeckCardItem
            key={card.card_id}
            card={card}
            count={count}
            canAdd={addable}
            isDimmed={isDimmed}
            onTap={onCardTap}
          />
        )
      })}
    </div>
  )
}
