import { useCardStore } from '@/stores/cardStore'
import { getFactionDisplay } from '@/lib/factions'
import { type Restriction } from '@kenyamaneko/overload-party-game-design-constants'
import { getRestrictionCopyCount } from '@/features/card/restriction'

interface Props {
  cardId: string
  count: number
  onAdd: (cardId: string) => void
  onRemove: (cardId: string) => void
}

/** DeckEntryListItem はデッキ内カードのリスト項目を表示します */
export function DeckEntryListItem({ cardId, count, onAdd, onRemove }: Props) {
  const allCards = useCardStore((s) => s.allCards)
  const card = allCards.find((c) => c.card_id === cardId)
  if (!card) return null

  const { color } = getFactionDisplay(card.faction)
  const maxCopies = getRestrictionCopyCount(card.restriction as Restriction)
  const isMax = count >= maxCopies

  return (
    <div className="flex items-center gap-2 px-4 py-[5px] border-b border-op-bg-darker">
      {/* ファクションドット */}
      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />

      {/* カード名 */}
      <span className="text-xs text-op-text flex-1 truncate min-w-0">
        {card.card_name}
        {card.resource_label && (
          <span className="text-op-text/40 ml-1">{card.resource_label}</span>
        )}
      </span>

      {/* 枚数 + ±ボタン */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          className="w-[18px] h-[18px] flex items-center justify-center bg-op-bg-darker border border-op-border text-op-error/80 hover:text-op-error text-sm leading-none transition-colors"
          onClick={() => onRemove(cardId)}
          style={{ borderRadius: 2 }}
        >
          −
        </button>
        <span
          className={`text-xs font-extrabold tabular-nums w-3 text-center ${
            isMax ? 'text-op-yellow' : 'text-op-accent'
          }`}
        >
          {count}
        </span>
        <button
          className={`w-[18px] h-[18px] flex items-center justify-center bg-op-bg-darker border border-op-border text-sm leading-none transition-colors ${
            isMax
              ? 'text-op-text/20 cursor-not-allowed'
              : 'text-op-success/80 hover:text-op-success'
          }`}
          onClick={() => !isMax && onAdd(cardId)}
          disabled={isMax}
          style={{ borderRadius: 2 }}
        >
          ＋
        </button>
      </div>
    </div>
  )
}
