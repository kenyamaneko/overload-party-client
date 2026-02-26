import { motion } from 'framer-motion'

interface ExpGainAnimationProps {
  amount: number
}

export function ExpGainAnimation({ amount }: ExpGainAnimationProps) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: [0, 1, 1, 0], y: -30 }}
      transition={{ duration: 1.5 }}
      className="text-op-accent font-bold text-sm absolute"
    >
      +{amount} EXP
    </motion.span>
  )
}
