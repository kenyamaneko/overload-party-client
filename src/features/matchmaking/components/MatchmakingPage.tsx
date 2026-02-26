import { motion } from 'framer-motion'
import { Button, LoadingSpinner } from '@/components'
import { useMatchmaking } from '../hooks/useMatchmaking'

export function MatchmakingPage() {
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
            Searching for opponent...
          </h1>
          <p className="text-2xl font-mono text-op-text/80">
            {formatTime(elapsed)}
          </p>
        </div>

        <p className="text-sm text-op-text/40">
          Looking for a match. Please wait.
        </p>

        <Button variant="ghost" onClick={cancel}>
          Cancel
        </Button>
      </motion.div>
    </div>
  )
}
