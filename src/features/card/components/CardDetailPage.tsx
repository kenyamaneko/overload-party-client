import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCardStore } from '@/stores/cardStore'
import { getFactionDisplay } from '@/lib/factions'
import { CardStatsTable } from './CardStatsTable'

const typeLabels: Record<string, string> = {
  resource: 'Resource',
  support: 'Support',
  action: 'Action',
}

const typeIcons: Record<string, string> = {
  resource: '🖥️',
  support: '🛡️',
  action: '⚡',
}

const scalabilityLabels: Record<string, string> = {
  scalable: 'Scalable',
  non_scalable: 'Non-Scalable',
  none: '-',
}

const restrictionLabels: Record<string, string> = {
  unlimited: 'Unlimited',
  semi_limited: 'Semi-Limited',
  limited: 'Limited',
}

export function CardDetailPage() {
  const { cardNo } = useParams()
  const navigate = useNavigate()
  const allCards = useCardStore((s) => s.allCards)
  const ownedCount = useCardStore((s) => s.ownedCount)

  const card = allCards.find((c) => c.card_no === Number(cardNo))

  if (!card) {
    return (
      <div className="min-h-screen p-6 flex flex-col items-center justify-center">
        <p className="text-op-text/60 mb-4">Card not found</p>
        <button onClick={() => navigate('/cards')} className="text-op-accent text-sm">
          Back to Cards
        </button>
      </div>
    )
  }

  const count = ownedCount(card.card_no)
  const factionInfo = getFactionDisplay(card.faction ?? 'neutral')

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate('/cards')}
        className="text-op-text/50 text-sm mb-4 hover:text-op-text transition-colors"
      >
        &larr; Back
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center"
      >
        {/* Card visual — 1:1.4 ratio, large */}
        <div
          className="w-[220px] aspect-[1/1.4] rounded-[10px] overflow-hidden flex flex-col relative mb-5"
          style={{
            background: factionInfo.gradient,
            border: `2px solid ${factionInfo.border}`,
            boxShadow: `inset 0 0 30px rgba(255,255,255,0.08), 0 8px 32px rgba(0,0,0,0.4)`,
          }}
        >
          {/* Cost badge */}
          <div className="absolute top-2 left-2 w-8 h-8 rounded-full bg-black/50 border border-white/30 flex items-center justify-center">
            <span className="text-base font-black text-white">{card.stats.deploy_cost}</span>
          </div>

          {/* Owned badge */}
          {count > 0 && (
            <span className="absolute top-2 right-2 text-xs bg-black/50 text-white px-1.5 py-0.5 rounded border border-white/20">
              x{count}
            </span>
          )}

          {/* Illustration area — top half */}
          <div className="flex-1 flex items-center justify-center">
            <span className="text-6xl" style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.4))' }}>
              {typeIcons[card.card_type] ?? '❓'}
            </span>
          </div>

          {/* Info area — bottom half */}
          <div className="flex-1 bg-black/30 backdrop-blur-sm px-3 py-2 flex flex-col justify-between">
            <div>
              <h1 className="text-sm font-bold text-white leading-tight" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
                {card.card_name}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-semibold text-white/70">
                  {factionInfo.name}
                </span>
                <span className="text-[10px] text-white/50">
                  {typeLabels[card.card_type] ?? card.card_type}
                </span>
              </div>
            </div>

            {card.card_type === 'resource' && (
              <div className="flex gap-4 text-xs font-bold mt-1">
                <span style={{ color: '#ff6b6b' }}>TP {card.stats.throughput}</span>
                <span style={{ color: '#69db7c' }}>AV {card.stats.availability}</span>
              </div>
            )}
          </div>
        </div>

        {/* Detail info below the card */}
        <div className="w-full bg-op-bg-darker rounded-xl p-4 space-y-4">
          {/* Meta */}
          <div className="flex gap-4 text-xs text-op-text/50">
            <span>#{card.card_no}</span>
            <span>{scalabilityLabels[card.scalability] ?? card.scalability}</span>
            <span>{restrictionLabels[card.restriction] ?? card.restriction}</span>
          </div>

          {/* Effect text */}
          <div className="bg-op-bg-dark rounded-lg p-3">
            <p className="text-sm text-op-text/80 leading-relaxed">{card.effect_text}</p>
          </div>

          {/* Stats */}
          <CardStatsTable stats={card.stats} />
        </div>
      </motion.div>
    </div>
  )
}
