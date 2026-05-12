import { motion } from 'framer-motion'
import type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'

interface FactionCardProps {
  id: FactionId
  name: string
  description: string
  color: string
  isSelected: boolean
  onClick: () => void
}

/** FactionCard はファクション選択カードを表示します */
export function FactionCard({ name, description, color, isSelected, onClick }: FactionCardProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`relative p-4 text-left transition-all clip-sm ${
        isSelected ? 'bg-[#16161e]' : 'bg-[#16161e]/60'
      }`}
    >
      <div
        className={`absolute inset-0 clip-sm pointer-events-none transition-colors border-2 ${
          isSelected ? 'border-op-primary' : 'border-transparent'
        }`}
      />
      <div
        className="w-10 h-10 rounded-full mb-3"
        style={{ backgroundColor: color }}
      />
      <h3 className="font-bold text-op-text mb-1">{name}</h3>
      <p className="text-op-text/60 text-xs leading-relaxed">{description}</p>
    </motion.button>
  )
}
