import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import type { Deck } from '@/types/card'

interface DeckListItemProps {
  deck: Deck
}

/** DeckListItem はデッキ一覧内の個別デッキ項目を表示します */
export function DeckListItem({ deck }: DeckListItemProps) {
  const { t } = useTranslation('card')
  const navigate = useNavigate()

  const total = deck.card_ids?.length ?? 0

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className="op-panel p-4"
    >
      <button
        onClick={() => navigate(`/decks/${deck.deck_id}`)}
        className="text-left w-full"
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
    </motion.div>
  )
}
