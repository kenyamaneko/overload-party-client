import { motion } from 'framer-motion'
import { useNavigationStore } from '@/stores/navigationStore'
import { api } from '@/lib/api'
import { Button } from '@/components'

export function StageNameConfirm() {
  const playerName = useNavigationStore((s) => s.playerName)
  const setStage = useNavigationStore((s) => s.setStage)
  const nextStage = useNavigationStore((s) => s.nextStage)
  const isSubmitting = useNavigationStore((s) => s.isSubmitting)
  const setSubmitting = useNavigationStore((s) => s.setSubmitting)

  async function handleConfirm() {
    setSubmitting(true)
    // API call to register name (skip on failure)
    await api.setPlayerName(playerName)
    setSubmitting(false)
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
      <p className="text-op-text mb-2 text-center">Your name is</p>
      <p className="text-2xl font-bold text-op-primary mb-8">{playerName}</p>
      <p className="text-op-text/60 mb-8 text-center">Is that correct?</p>

      <div className="flex gap-4">
        <Button variant="secondary" onClick={() => setStage(2)} disabled={isSubmitting}>
          Change
        </Button>
        <Button onClick={handleConfirm} isLoading={isSubmitting}>
          Confirm
        </Button>
      </div>
    </motion.div>
  )
}
