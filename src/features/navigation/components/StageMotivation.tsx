import { motion } from 'framer-motion'
import { useNavigationStore } from '@/stores/navigationStore'
import { api } from '@/lib/api'
import type { MotivationId } from '@/types/api'

const MOTIVATIONS: { id: MotivationId; label: string; emoji: string }[] = [
  {
    id: 'learn',
    label: 'Learn cloud services and acquire the best design skills',
    emoji: '📚',
  },
  {
    id: 'fun',
    label: 'Spend enjoyable time playing card games',
    emoji: '🎮',
  },
  {
    id: 'social',
    label: 'Interact with cute characters',
    emoji: '💬',
  },
]

export function StageMotivation() {
  const setMotivation = useNavigationStore((s) => s.setMotivation)
  const nextStage = useNavigationStore((s) => s.nextStage)

  async function handleSelect(id: MotivationId) {
    setMotivation(id)
    await api.selectMotivation(id)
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
      <p className="text-op-text mb-8 text-center max-w-sm">
        What brings you to this adventure?
      </p>

      <div className="flex flex-col gap-3 w-full max-w-sm">
        {MOTIVATIONS.map((m) => (
          <motion.button
            key={m.id}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleSelect(m.id)}
            className="bg-op-bg-darker hover:bg-op-bg-darker/80 rounded-xl p-4 text-left flex items-center gap-4 transition-colors"
          >
            <span className="text-3xl">{m.emoji}</span>
            <span className="text-op-text text-sm">{m.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  )
}
