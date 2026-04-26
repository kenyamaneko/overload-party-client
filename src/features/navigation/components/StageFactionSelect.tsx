import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation, Trans } from 'react-i18next'
import { useNavigationStore } from '@/stores/navigationStore'
import { usePlayerStore } from '@/stores/playerStore'
import { api } from '@/lib/api'
import { SELECTABLE_FACTION_LIST, getFactionDisplay } from '@/lib/factions'
import { Button, Modal } from '@/components'
import { FactionCard } from './FactionCard'
import type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'

/** StageFactionSelect はオンボーディングのファクション選択ステージを表示します */
export function StageFactionSelect() {
  const { t } = useTranslation('navigation')
  const selectedFaction = useNavigationStore((s) => s.selectedFaction)
  const setFaction = useNavigationStore((s) => s.setFaction)
  const nextStage = useNavigationStore((s) => s.nextStage)
  const isSubmitting = useNavigationStore((s) => s.isSubmitting)
  const setSubmitting = useNavigationStore((s) => s.setSubmitting)
  const isFactionPending = usePlayerStore((s) => s.isFactionPending)
  const [pendingFaction, setPendingFaction] = useState<FactionId | null>(null)

  async function handleConfirm() {
    if (!pendingFaction) return
    setSubmitting(true)
    setFaction(pendingFaction)
    usePlayerStore.getState().setFactionPending(true)
    // オンボード完了は initial faction 確定と一体で起きるため、shop 経由の
    // selectFaction ではなく onboarding/complete を呼ぶ (player-onboarded を発行する経路)。
    await api.completeOnboarding(pendingFaction)
    setSubmitting(false)
    setPendingFaction(null)
    nextStage()
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="min-h-screen flex flex-col items-center justify-center p-6"
    >
      <div className="text-5xl mb-4">🤖</div>
      <p className="text-op-text mb-6 text-center max-w-sm">
        {t('factionSelect.instruction')}
      </p>

      <div className="grid grid-cols-2 gap-3 max-w-sm w-full mb-6">
        {SELECTABLE_FACTION_LIST.map((f) => (
          <FactionCard
            key={f.id}
            id={f.id}
            name={f.name}
            description={t(`factionSelect.factionDescription.${f.id}`)}
            color={f.color}
            isSelected={selectedFaction === f.id}
            onClick={() => setPendingFaction(f.id)}
          />
        ))}
      </div>

      {isFactionPending && (
        <p className="text-op-text-secondary text-sm animate-pulse mb-4">
          {t('common:factionSelecting')}
        </p>
      )}

      <Modal
        isOpen={pendingFaction !== null}
        onClose={() => setPendingFaction(null)}
        title={t('factionSelect.confirmTitle')}
      >
        <p className="text-op-text mb-4">
          <Trans
            i18nKey="factionSelect.confirmMessage"
            ns="navigation"
            values={{ faction: pendingFaction ? getFactionDisplay(pendingFaction).name : '' }}
            components={{ bold: <span className="font-bold text-op-primary" /> }}
          />
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setPendingFaction(null)} disabled={isSubmitting}>
            {t('common:cancel')}
          </Button>
          <Button onClick={handleConfirm} isLoading={isSubmitting}>
            {t('common:confirm')}
          </Button>
        </div>
      </Modal>
    </motion.div>
  )
}
