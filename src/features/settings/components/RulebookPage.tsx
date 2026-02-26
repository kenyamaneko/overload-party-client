import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

const rules = [
  {
    title: 'Game Overview',
    content: `Overload Party is a 2-player digital card game themed around cloud infrastructure. Each player builds a server infrastructure using resource, support, and action cards to accumulate Deployment Value (DV) and achieve victory.`,
  },
  {
    title: 'Win Conditions',
    content: `The game ends when either player accumulates enough DV (default: 10) or when a player's resources are completely destroyed. The player with more DV wins.`,
  },
  {
    title: 'Field Layout',
    content: `Each player's field has 3 zones:\n• Frontend (3 slots) — Handles incoming traffic\n• Backend (3 slots) — Processes requests\n• Support (3 slots) — Provides buffs to other resources`,
  },
  {
    title: 'Card Types',
    content: `• Resource — Deployable infrastructure with TP/AV stats\n• Support — Attachable cards that buff resources\n• Action — One-time use cards with immediate effects`,
  },
  {
    title: 'Turn Phases',
    content: `Each turn has these phases:\n1. Draw — Draw cards from repo\n2. DV Generation — Resources generate DV\n3. Main — Deploy cards, scale up, use effects\n4. Battle — Attack opponent's resources\n5. End — Cleanup and turn passes`,
  },
  {
    title: 'Resource Stats',
    content: `• Throughput (TP) — Attack power\n• Availability (AV) — Health points\n• Deploy Cost — Budget required to deploy\n• Request Cost — Budget consumed per action\n• SLA Penalty — DV lost when destroyed`,
  },
  {
    title: 'Scaling',
    content: `Scalable resources can be upgraded from Small → Medium → Large, increasing their stats. Each scale-up costs additional budget.`,
  },
  {
    title: 'Deck Building',
    content: `• Decks must contain exactly 30 cards\n• Limited cards: max 1 copy\n• Semi-Limited cards: max 2 copies\n• Unlimited cards: max 3 copies\n• You can only use cards you own`,
  },
]

export function RulebookPage() {
  const navigate = useNavigate()
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-3">
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => navigate(-1)}
          className="text-op-text/50 text-sm hover:text-op-text transition-colors"
        >
          &larr;
        </button>
        <h1 className="text-lg font-bold text-op-primary">Rulebook</h1>
      </div>

      {rules.map((rule, i) => (
        <div key={i} className="bg-op-bg-darker rounded-xl overflow-hidden">
          <button
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className="w-full text-left px-4 py-3 flex items-center justify-between"
          >
            <span className="text-sm font-semibold text-op-text">{rule.title}</span>
            <span className="text-op-text/30 text-xs">
              {openIndex === i ? '▲' : '▼'}
            </span>
          </button>
          <AnimatePresence>
            {openIndex === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <p className="px-4 pb-3 text-xs text-op-text/60 leading-relaxed whitespace-pre-line">
                  {rule.content}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}
