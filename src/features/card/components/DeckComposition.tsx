import { useTranslation } from 'react-i18next'
import { useCardStore } from '@/stores/cardStore'
import { INITIAL_VALUES } from '@kenyamaneko/overload-party-gamedata/constants'

interface DeckCompositionProps {
  cards: string[]
  onRemove: (cardId: string) => void
}

export function DeckComposition({ cards, onRemove }: DeckCompositionProps) {
  const { t } = useTranslation('card')
  const ownedCards = useCardStore((s) => s.ownedCards)

  // Group by card_id with count
  const grouped = new Map<string, number>()
  for (const id of cards) {
    grouped.set(id, (grouped.get(id) ?? 0) + 1)
  }

  const entries = [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b))

  // Cost distribution
  const costDistribution = new Map<number, number>()
  for (const id of cards) {
    const def = ownedCards.find((c) => c.card_id === id)
    if (def) {
      const cost = def.stats.deploy_turn
      costDistribution.set(cost, (costDistribution.get(cost) ?? 0) + 1)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-op-text">{t('deck.composition', { current: cards.length, max: INITIAL_VALUES.deckSize })}</span>
      </div>

      {/* Cost curve */}
      {cards.length > 0 && (
        <div className="flex items-end gap-1 h-10">
          {[0, 1, 2, 3, 4, 5].map((cost) => {
            const count = costDistribution.get(cost) ?? 0
            const maxHeight = 32
            const height = cards.length > 0 ? (count / cards.length) * maxHeight : 0
            return (
              <div key={cost} className="flex flex-col items-center flex-1">
                <div
                  className="w-full bg-op-accent/40 rounded-t"
                  style={{ height: `${Math.max(height, 2)}px` }}
                />
                <span className="text-[8px] text-op-text/40">{cost}</span>
              </div>
            )
          })}
        </div>
      )}

      {/* Card list */}
      <div className="space-y-0.5 overflow-y-auto max-h-[30vh]">
        {entries.length === 0 ? (
          <p className="text-xs text-op-text/30 text-center py-4">
            {t('deck.addCardsHint')}
          </p>
        ) : (
          entries.map(([cardId, count]) => {
            const def = ownedCards.find((c) => c.card_id === cardId)
            return (
              <button
                key={cardId}
                onClick={() => onRemove(cardId)}
                className="w-full text-left flex items-center gap-2 px-2 py-1 rounded hover:bg-op-bg-dark transition-colors group"
              >
                <span className="text-xs text-op-text flex-1 truncate">
                  {def?.card_name ?? cardId}
                  {def?.resource_label && <span className="text-op-text/40 ml-1">{def.resource_label}</span>}
                </span>
                <span className="text-xs text-op-accent">x{count}</span>
                <span className="text-[10px] text-op-error/0 group-hover:text-op-error/60 transition-colors">
                  -
                </span>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
