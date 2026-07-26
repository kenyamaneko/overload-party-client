import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Button } from '@/components'
import { useBattleResult } from '../hooks/useBattleResult'
import { useLevelUpCheck } from '../hooks/useLevelUpCheck'
import { LevelUpDialog } from './LevelUpDialog'
import type { BattleOutcome } from '@/lib/battle/battleOutcome'

const RESULT_DISPLAY: Record<BattleOutcome, { labelKey: BattleOutcome; colorClass: string }> = {
  victory: { labelKey: 'victory', colorClass: 'text-op-success' },
  defeat: { labelKey: 'defeat', colorClass: 'text-op-error' },
  draw: { labelKey: 'draw', colorClass: 'text-op-text' },
}

/** BattleResultPage はバトル結果画面を表示します */
export function BattleResultPage() {
  const { t } = useTranslation('result')
  const { outcome, winReason, goHome, rematch } = useBattleResult()
  const { newLevel, dismiss } = useLevelUpCheck()

  return (
    <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 12 }}
        className="text-center space-y-6"
      >
        {outcome && (
          <h1 className={`text-5xl font-black ${RESULT_DISPLAY[outcome].colorClass}`}>
            {t(RESULT_DISPLAY[outcome].labelKey)}
          </h1>
        )}

        {winReason && (
          <p className="text-sm text-op-text/50">{winReason}</p>
        )}

        <div className="flex gap-3">
          <Button variant="secondary" onClick={goHome}>
            {t('home')}
          </Button>
          <Button onClick={rematch}>
            {t('rematch')}
          </Button>
        </div>
      </motion.div>

      {newLevel !== null && (
        <LevelUpDialog level={newLevel} onClose={dismiss} />
      )}
    </div>
  )
}
