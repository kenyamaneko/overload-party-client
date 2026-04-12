import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Button, LoadingSpinner } from '@/components'
import { useMatchmaking } from '../hooks/useMatchmaking'

/** MatchmakingPage はマッチメイキング待機画面を表示します */
export function MatchmakingPage() {
  const { t } = useTranslation('matchmaking')
  const { elapsed, formatTime, cancel } = useMatchmaking()

  return (
    <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-6"
      >
        <LoadingSpinner size="lg" />

        <div>
          <h1 className="text-xl font-bold text-op-primary mb-2">
            {t('searching')}
          </h1>
          <p className="text-2xl font-mono text-op-text/80">
            {formatTime(elapsed)}
          </p>
        </div>

        <p className="text-sm text-op-text/40">
          {t('pleaseWait')}
        </p>

        <Button variant="ghost" onClick={cancel}>
          {t('common:cancel')}
        </Button>
      </motion.div>
    </div>
  )
}
