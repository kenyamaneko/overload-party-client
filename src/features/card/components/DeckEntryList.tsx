import { INITIAL_VALUES } from '@kenyamaneko/overload-party-game-design-constants'
import { DeckEntryListItem } from './DeckEntryListItem'

type DeckEntry = { cardId: string; count: number }

interface Props {
  deckEntries: DeckEntry[]
  totalCount: number
  onAdd: (cardId: string) => void
  onRemove: (cardId: string) => void
}

/** DeckEntryList はデッキ内カードのリスト表示を行います */
export function DeckEntryList({ deckEntries, totalCount, onAdd, onRemove }: Props) {
  return (
    <div className="flex flex-col h-full">
      {/* ヘッダー: 枚数カウント */}
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-op-border flex-shrink-0">
        <span className="text-[10px] font-bold text-op-text/50 tracking-wider uppercase">
          デッキ
        </span>
        <span
          className={`text-xs font-extrabold tabular-nums ${
            totalCount >= INITIAL_VALUES.deckSize ? 'text-op-yellow' : 'text-op-accent'
          }`}
        >
          {totalCount}/{INITIAL_VALUES.deckSize}
        </span>
      </div>

      {/* カードリスト */}
      <div className="flex-1 overflow-y-auto">
        {deckEntries.length === 0 ? (
          <p className="text-xs text-op-text/30 text-center py-6">
            上のカードをタップして追加
          </p>
        ) : (
          deckEntries.map(({ cardId, count }) => (
            <DeckEntryListItem
              key={cardId}
              cardId={cardId}
              count={count}
              onAdd={onAdd}
              onRemove={onRemove}
            />
          ))
        )}
      </div>
    </div>
  )
}
