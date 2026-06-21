import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { useCardStore } from '@/stores/cardStore'
import { CardDetailOverlay } from '@/components/card'

/** CardDetailPage はカード詳細画面を表示します */
export function CardDetailPage() {
  const { t } = useTranslation('card')
  const { cardId } = useParams()
  const navigate = useNavigate()
  const allCards = useCardStore((s) => s.allCards)
  const getOwnedCount = useCardStore((s) => s.getOwnedCount)

  const card = allCards.find((c) => c.card_id === cardId)

  if (!card) {
    return (
      <div
        className="absolute inset-0 z-50 p-6 flex flex-col items-center justify-center"
        style={{ background: 'rgba(0, 0, 0, 0.4)' }}
        onClick={() => navigate('/cards')}
      >
        <p className="text-op-text/60 mb-4">{t('cardNotFound')}</p>
        <button onClick={() => navigate('/cards')} className="text-op-accent text-sm">
          {t('backToCards')}
        </button>
      </div>
    )
  }

  const count = getOwnedCount(card.card_id)
  const goBack = () => navigate('/cards')

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-50"
    >
      <CardDetailOverlay card={card} ownedCount={count} onClose={goBack} />
    </motion.div>
  )
}
