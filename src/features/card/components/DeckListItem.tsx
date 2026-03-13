import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import type { Deck } from '@/types/card'
import { useCardStore } from '@/stores/cardStore'

interface DeckListItemProps {
  deck: Deck
  onDelete: (id: number) => void
}

export function DeckListItem({ deck, onDelete }: DeckListItemProps) {
  const { t } = useTranslation('card')
  const navigate = useNavigate()
  const ownedCards = useCardStore((s) => s.ownedCards)

  // Compute faction distribution
  const factionCounts: Record<string, number> = {}
  if (deck.card_nos) {
    for (const no of deck.card_nos) {
      const def = ownedCards.find((c) => c.card_no === no)
      if (def) {
        factionCounts[def.faction] = (factionCounts[def.faction] ?? 0) + 1
      }
    }
  }

  const total = deck.card_nos?.length ?? 0

  const factionBarColors: Record<string, string> = {
    SHE: 'bg-faction-she',
    Tenki: 'bg-faction-tenki',
    Sugar: 'bg-faction-sugar',
    Tuners: 'bg-faction-tuners',
    Neutral: 'bg-op-text/30',
  }

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className="bg-op-bg-darker rounded-xl p-4 border border-op-primary/10"
    >
      <div className="flex items-start justify-between mb-2">
        <button
          onClick={() => navigate(`/decks/${deck.deck_id}/edit`)}
          className="text-left flex-1"
        >
          <h3 className="text-sm font-semibold text-op-text">{deck.deck_name}</h3>
          <div className="flex items-center gap-2 text-xs text-op-text/50 mt-0.5">
            <span>{t('deck.cardsCount', { count: total })}</span>
            {deck.is_valid ? (
              <span className="text-op-success">{t('deck.valid')}</span>
            ) : (
              <span className="text-op-error">{t('deck.invalid')}</span>
            )}
          </div>
        </button>
        <button
          onClick={() => onDelete(deck.deck_id)}
          className="text-op-error/60 hover:text-op-error text-xs px-2 py-1 transition-colors"
        >
          {t('common:delete')}
        </button>
      </div>

      {/* Faction distribution bar */}
      {total > 0 && (
        <div className="h-1.5 rounded-full overflow-hidden flex">
          {Object.entries(factionCounts).map(([faction, count]) => (
            <div
              key={faction}
              className={factionBarColors[faction] ?? 'bg-op-text/20'}
              style={{ width: `${(count / total) * 100}%` }}
            />
          ))}
        </div>
      )}
    </motion.div>
  )
}
