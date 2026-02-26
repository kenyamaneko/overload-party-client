import { motion } from 'framer-motion'
import type { FactionId } from '@/types/api'

interface FactionCardProps {
  id: FactionId
  name: string
  description: string
  color: string
  isSelected: boolean
  onClick: () => void
}

export function FactionCard({ name, description, color, isSelected, onClick }: FactionCardProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`rounded-xl p-4 text-left transition-all border-2 ${
        isSelected
          ? 'border-op-primary bg-op-bg-darker'
          : 'border-transparent bg-op-bg-darker/60 hover:bg-op-bg-darker'
      }`}
    >
      <div
        className="w-10 h-10 rounded-full mb-3"
        style={{ backgroundColor: color }}
      />
      <h3 className="font-bold text-op-text mb-1">{name}</h3>
      <p className="text-op-text/60 text-xs leading-relaxed">{description}</p>
    </motion.button>
  )
}
