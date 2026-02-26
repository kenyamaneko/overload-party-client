import { motion } from 'framer-motion'

interface DestroyAnimationProps {
  cardName: string
}

export function DestroyAnimation({ cardName }: DestroyAnimationProps) {
  return (
    <motion.div
      initial={{ opacity: 1, scale: 1 }}
      animate={{ opacity: 0, scale: 0.3, rotate: 15 }}
      transition={{ duration: 0.6 }}
      className="text-center"
    >
      <div className="text-2xl font-black text-op-error mb-1">DESTROYED</div>
      <div className="text-op-text/50 text-sm">{cardName}</div>
    </motion.div>
  )
}
