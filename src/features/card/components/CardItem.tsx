import { useNavigate } from 'react-router-dom'
import type { CardDefinition } from '@/types/card'
import { useCardStore } from '@/stores/cardStore'
import { ListCard } from '@/components/card'

interface CardItemProps {
  card: CardDefinition
}

export function CardItem({ card }: CardItemProps) {
  const navigate = useNavigate()
  const owned = useCardStore((s) => s.isOwned(card.card_id))

  return (
    <button
      onClick={() => navigate(`/cards/${card.card_id}`)}
      className={`w-full active:scale-95 transition-[transform,opacity] ${
        owned ? 'opacity-100' : 'opacity-40'
      }`}
    >
      <ListCard card={card} />
    </button>
  )
}
