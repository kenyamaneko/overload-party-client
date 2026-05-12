import { useNavigate } from 'react-router-dom'
import type { CardDefinition } from '@kenyamaneko/overload-party-api-card'
import { useCardStore } from '@/stores/cardStore'
import { CardSVG } from '@/components/card/CardSVG'
import { toCardSVGData } from '@/components/card/cardUtils'

interface CardItemProps {
  card: CardDefinition
}

/** CardItem はカード一覧内の個別カード項目を表示します */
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
      <CardSVG card={toCardSVGData(card)} />
    </button>
  )
}
