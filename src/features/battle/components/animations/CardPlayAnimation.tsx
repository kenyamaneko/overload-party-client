import { motion } from 'framer-motion'

interface CardPlayAnimationProps {
  cardName: string
}

export function CardPlayAnimation({ cardName }: CardPlayAnimationProps) {
  return (
    <motion.div
      initial={{ y: 100, opacity: 0, scale: 0.5 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', damping: 15, stiffness: 200 }}
      className="bg-op-accent/20 backdrop-blur-sm rounded-xl px-6 py-3 border border-op-accent/40"
    >
      <span className="text-op-accent font-bold text-lg">DEPLOY</span>
      <br />
      <span className="text-op-text text-sm">{cardName}</span>
    </motion.div>
  )
}
