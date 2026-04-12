import { motion, AnimatePresence } from 'framer-motion'

interface LevelUpOverlayProps {
  isVisible: boolean
  newLevel: number
  onDismiss: () => void
}

/** LevelUpOverlay はレベルアップ時のオーバーレイアニメーションを表示します */
export function LevelUpOverlay({ isVisible, newLevel, onDismiss }: LevelUpOverlayProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 10, stiffness: 150 }}
            className="text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: 2, duration: 0.5 }}
              className="text-5xl font-black text-op-success mb-2"
            >
              LEVEL UP!
            </motion.div>
            <div className="text-3xl font-bold text-op-accent">
              Lv. {newLevel}
            </div>
            <p className="text-xs text-op-text/40 mt-4">Tap to continue</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
