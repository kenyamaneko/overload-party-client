import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '@/stores/appStore'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'
import { Button } from '@/components'

/** StageOpMovie はオンボーディングのオープニングムービーステージを表示します。
 * このステージのボタン操作 = scenario 読了として scenario の completeOnboarding を呼び、
 * player-onboarded を発行する経路。
 */
export function StageOpMovie() {
  const { t } = useTranslation('navigation')
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete)
  const [isCompleting, setIsCompleting] = useState(false)

  async function handleStart() {
    if (isCompleting) return
    setIsCompleting(true)
    const res = await api.completeOnboarding()
    if (!res.ok) {
      console.error('[StageOpMovie] completeOnboarding failed:', res.error)
      showErrorDialog('common:loadFailed', res.error ?? 'common:loadFailedDetail')
      setIsCompleting(false)
      return
    }
    setOnboardingComplete()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center justify-center p-6"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="text-center"
      >
        <div className="text-8xl mb-6">🎬</div>
        <h2 className="text-3xl font-bold text-op-primary mb-4">{t('auth:appTitle')}</h2>
        <p className="text-op-text/60 mb-8">{t('opMovie.comingSoon')}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        <Button size="lg" onClick={handleStart} isLoading={isCompleting}>
          {t('opMovie.startAdventure')}
        </Button>
      </motion.div>
    </motion.div>
  )
}
