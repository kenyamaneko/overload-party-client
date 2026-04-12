import { motion } from 'framer-motion'
import type { BattleMode } from '@/stores/battleStore'

interface ModeSelectCardProps {
  mode: BattleMode
  title: string
  description: string
  icon: string
  isSelected: boolean
  onSelect: (mode: BattleMode) => void
}

/** ModeSelectCard はバトルモード選択カードを表示します */
export function ModeSelectCard({ mode, title, description, icon, isSelected, onSelect }: ModeSelectCardProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect(mode)}
      className={`group relative w-full text-left p-4 clip-md transition-colors ${
        isSelected
          ? 'bg-op-primary/10'
          : 'bg-op-bg-darker'
      }`}
    >
      <div className={`absolute inset-0 clip-md border-2 pointer-events-none transition-colors ${
        isSelected
          ? 'border-op-primary'
          : 'border-op-primary/10 group-hover:border-op-primary/30'
      }`} />
      <div className="flex items-center gap-3">
        <span className="text-3xl">{icon}</span>
        <div>
          <h3 className="text-base font-bold text-op-text">{title}</h3>
          <p className="text-xs text-op-text/50">{description}</p>
        </div>
      </div>
    </motion.button>
  )
}
