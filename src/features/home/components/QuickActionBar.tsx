import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const actions = [
  { label: 'Battle', icon: '⚔', to: '/battle', color: 'from-op-error/20 to-op-error/5' },
  { label: 'Deck Edit', icon: '✎', to: '/decks', color: 'from-op-accent/20 to-op-accent/5' },
  { label: 'Shop', icon: '🛒', to: '/shop', color: 'from-op-success/20 to-op-success/5' },
] as const

export function QuickActionBar() {
  const navigate = useNavigate()

  return (
    <div className="grid grid-cols-3 gap-3">
      {actions.map((action) => (
        <motion.button
          key={action.to}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(action.to)}
          className={`bg-gradient-to-b ${action.color} rounded-xl p-4 flex flex-col items-center gap-2 border border-op-primary/10`}
        >
          <span className="text-2xl">{action.icon}</span>
          <span className="text-xs font-semibold text-op-text">{action.label}</span>
        </motion.button>
      ))}
    </div>
  )
}
