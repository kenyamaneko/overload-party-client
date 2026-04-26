import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useNavigationStore } from '@/stores/navigationStore'
import { api } from '@/lib/api'
import { Button } from '@/components'

/** StageNameConfirm はオンボーディングの名前確認ステージを表示します。
 * 業務バリデーションの SSoT は account にあるため、scenario 経由で 400 を
 * 受け取った場合は再入力ステージへ戻して account の判定をユーザーへ即時に伝える。
 */
export function StageNameConfirm() {
  const { t } = useTranslation('navigation')
  const playerName = useNavigationStore((s) => s.playerName)
  const setStage = useNavigationStore((s) => s.setStage)
  const nextStage = useNavigationStore((s) => s.nextStage)
  const isSubmitting = useNavigationStore((s) => s.isSubmitting)
  const setSubmitting = useNavigationStore((s) => s.setSubmitting)
  const [serverError, setServerError] = useState<string | null>(null)

  async function handleConfirm() {
    setServerError(null)
    setSubmitting(true)
    const res = await api.setOnboardingName(playerName)
    setSubmitting(false)
    if (!res.ok) {
      // 400 は account の業務バリデーション違反。再入力ステージへ戻す。
      if (res.status === 400) {
        setStage(2)
        return
      }
      setServerError(res.error ?? t('common:loadFailedDetail'))
      return
    }
    nextStage()
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="min-h-screen flex flex-col items-center justify-center p-6"
    >
      <div className="text-5xl mb-6">🤖</div>
      <p className="text-op-text mb-2 text-center">{t('nameConfirm.yourNameIs')}</p>
      <p className="text-2xl font-bold text-op-primary mb-8">{playerName}</p>
      <p className="text-op-text/60 mb-8 text-center">{t('nameConfirm.isCorrect')}</p>

      {serverError && (
        <p className="text-op-warning text-sm mb-4 text-center max-w-sm">{serverError}</p>
      )}

      <div className="flex gap-4">
        <Button variant="secondary" onClick={() => setStage(2)} disabled={isSubmitting}>
          {t('nameConfirm.change')}
        </Button>
        <Button onClick={handleConfirm} isLoading={isSubmitting}>
          {t('common:confirm')}
        </Button>
      </div>
    </motion.div>
  )
}
