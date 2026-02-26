import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigationStore } from '@/stores/navigationStore'
import { api } from '@/lib/api'
import { SELECTABLE_FACTION_LIST, getFactionDisplay } from '@/lib/factions'
import { Button, Modal } from '@/components'
import { FactionCard } from './FactionCard'
import type { FactionId } from '@/generated/constants'

export function StageFactionSelect() {
  const selectedFaction = useNavigationStore((s) => s.selectedFaction)
  const setFaction = useNavigationStore((s) => s.setFaction)
  const nextStage = useNavigationStore((s) => s.nextStage)
  const isSubmitting = useNavigationStore((s) => s.isSubmitting)
  const setSubmitting = useNavigationStore((s) => s.setSubmitting)
  const [pendingFaction, setPendingFaction] = useState<FactionId | null>(null)

  async function handleConfirm() {
    if (!pendingFaction) return
    setSubmitting(true)
    setFaction(pendingFaction)
    await api.selectFaction(pendingFaction)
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
        Choose your faction. Each faction has unique cards and playstyles.
      </p>

      <div className="grid grid-cols-2 gap-3 max-w-sm w-full mb-6">
        {SELECTABLE_FACTION_LIST.map((f) => (
          <FactionCard
            key={f.id}
            id={f.id}
            name={f.name}
            description={f.description}
            color={f.color}
            isSelected={selectedFaction === f.id}
            onClick={() => setPendingFaction(f.id)}
          />
        ))}
      </div>

      <Modal
        isOpen={pendingFaction !== null}
        onClose={() => setPendingFaction(null)}
        title="Confirm Faction"
      >
        <p className="text-op-text mb-4">
          Choose <span className="font-bold text-op-primary">{pendingFaction ? getFactionDisplay(pendingFaction).name : ''}</span>?
          This cannot be changed later.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setPendingFaction(null)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} isLoading={isSubmitting}>
            Confirm
          </Button>
        </div>
      </Modal>
    </motion.div>
  )
}
