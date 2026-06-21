import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '@/stores/gameStore'

/** OpponentDisconnectBanner は相手プレイヤーの切断を通知するバナーです */
export function OpponentDisconnectBanner() {
  const { t } = useTranslation('battle')
  const isVisible = useGameStore((s) => s.isOpponentDisconnected)

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute top-0 left-0 right-0 z-[75] flex items-center justify-center gap-2 py-2"
          style={{
            background: 'rgba(255, 170, 0, 0.15)',
            backdropFilter: 'blur(8px)',
            borderBottom: '1px solid rgba(255, 170, 0, 0.3)',
          }}
        >
          <div
            className="animate-spin rounded-full border-2 border-yellow-400/30 border-t-yellow-400"
            style={{ width: 14, height: 14 }}
          />
          <span
            style={{
              fontFamily: "'Noto Sans JP', sans-serif",
              fontSize: 12,
              fontWeight: 700,
              color: 'rgba(255, 200, 60, 0.9)',
            }}
          >
            {t('field.opponentDisconnected')}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
