import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Button } from '@/components'
import { LEVEL } from '@kenyamaneko/overload-party-generated/constants'
import { useBattleResult } from '../hooks/useBattleResult'

export function BattleResultPage() {
  const { t } = useTranslation('result')
  const { isVictory, winReason, goHome, rematch } = useBattleResult()

  return (
    <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 12 }}
        className="text-center space-y-6"
      >
        {/* Victory / Defeat */}
        <h1
          className={`text-5xl font-black ${
            isVictory ? 'text-op-success' : 'text-op-error'
          }`}
        >
          {isVictory ? t('victory') : t('defeat')}
        </h1>

        {/* Win reason */}
        {winReason && (
          <p className="text-sm text-op-text/50">{winReason}</p>
        )}

        {/* Placeholder stats */}
        <div className="bg-op-bg-darker rounded-xl p-4 space-y-2 min-w-[240px]">
          <div className="flex justify-between text-sm">
            <span className="text-op-text/60">{t('expGained')}</span>
            <span className="text-op-accent font-bold">+{isVictory ? LEVEL.expWin : LEVEL.expLoss}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="secondary" onClick={goHome}>
            {t('home')}
          </Button>
          <Button onClick={rematch}>
            {t('rematch')}
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
