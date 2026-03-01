import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { useCardStore } from '@/stores/cardStore'
import { CardDetailView } from '@/components/card'

export function CardDetailPage() {
  const { t } = useTranslation('card')
  const { cardNo } = useParams()
  const navigate = useNavigate()
  const allCards = useCardStore((s) => s.allCards)
  const ownedCount = useCardStore((s) => s.ownedCount)

  const card = allCards.find((c) => c.card_no === Number(cardNo))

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

  const count = ownedCount(card.card_no)
  const goBack = () => navigate('/cards')

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col items-center justify-center p-4 overflow-y-auto"
      style={{ background: 'rgba(0, 0, 0, 0.4)' }}
      onClick={goBack}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-[90%]">
          <CardDetailView card={card} ownedCount={count} />
        </div>
      </motion.div>
    </div>
  )
}
