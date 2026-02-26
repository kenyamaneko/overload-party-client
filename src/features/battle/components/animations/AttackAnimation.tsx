import { motion } from 'framer-motion'

interface AttackAnimationProps {
  damage: number
}

export function AttackAnimation({ damage }: AttackAnimationProps) {
  return (
    <motion.div
      initial={{ scale: 2, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.4 }}
      className="text-center"
    >
      <motion.div
        animate={{ rotate: [0, -5, 5, -5, 0] }}
        transition={{ duration: 0.3 }}
        className="text-4xl font-black text-op-error"
      >
        -{damage}
      </motion.div>
      <div className="text-op-error/60 text-sm font-bold mt-1">ATTACK</div>
    </motion.div>
  )
}
