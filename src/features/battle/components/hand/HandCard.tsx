import type { HandCard as HandCardType } from '@/types/game'
import { useCardStore } from '@/stores/cardStore'
import { getFactionDisplay } from '@/lib/factions'

interface HandCardProps {
  card: HandCardType
  isSelected: boolean
  onSelect: (instanceId: string) => void
}

export function HandCard({ card, isSelected, onSelect }: HandCardProps) {
  const allCards = useCardStore((s) => s.allCards)
  const def = allCards.find((c) => c.card_no === card.cardId)
  const factionInfo = getFactionDisplay(def?.faction ?? 'neutral')

  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onSelect(card.instanceId)
      }}
      className="relative transition-[filter,box-shadow] duration-300"
      style={{
        width: 'var(--card-w)',
        height: 'var(--card-h)',
        borderRadius: 'calc(var(--gw) * 0.013)',
        filter: isSelected ? 'brightness(1.2)' : undefined,
        boxShadow: isSelected
          ? '0 0 15px rgba(0, 200, 255, 0.6), 0 5px 20px rgba(0,0,0,0.5)'
          : undefined,
      }}
    >
      {/* Selection glow ring */}
      {isSelected && (
        <span
          className="absolute pointer-events-none animate-[select-glow_1s_ease-in-out_infinite]"
          style={{
            inset: 'calc(var(--gw) * -0.005)',
            borderRadius: 'calc(var(--gw) * 0.015)',
            border: '1px solid rgba(0,200,255,0.8)',
          }}
        />
      )}

      {/* Card inner */}
      <div
        className="w-full h-full overflow-hidden flex flex-col items-center justify-between relative"
        style={{
          borderRadius: 'calc(var(--gw) * 0.013)',
          padding: 'calc(var(--gw) * 0.005)',
          background: factionInfo.gradient,
          border: `1px solid ${factionInfo.border}`,
          boxShadow: `inset 0 0 10px rgba(255,255,255,0.08)`,
        }}
      >
        {/* Cost badge */}
        <div
          className="absolute rounded-full bg-black/50 border border-white/30 flex items-center justify-center"
          style={{
            top: 'calc(var(--gw) * 0.005)',
            left: 'calc(var(--gw) * 0.005)',
            width: 'calc(var(--gw) * 0.035)',
            height: 'calc(var(--gw) * 0.035)',
          }}
        >
          <span className="font-black text-white" style={{ fontSize: 'calc(var(--gw) * 0.018)' }}>
            {def?.stats.deploy_cost ?? '?'}
          </span>
        </div>

        {/* Icon / illustration area */}
        <div
          className="flex-1 flex items-center justify-center"
          style={{ fontSize: 'calc(var(--gw) * 0.05)', marginTop: 'calc(var(--gw) * 0.02)', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.3))' }}
        >
          {def?.card_type === 'resource' ? '🖥️' : def?.card_type === 'support' ? '🛡️' : '⚡'}
        </div>

        {/* Card name */}
        <div
          className="font-bold tracking-wider text-center text-white leading-tight truncate w-full"
          style={{ fontSize: 'calc(var(--gw) * 0.013)', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
        >
          {def?.card_name ?? 'Unknown'}
        </div>

        {/* Stats */}
        {def?.card_type === 'resource' && (
          <div className="flex font-bold text-white" style={{ gap: 'calc(var(--gw) * 0.01)', fontSize: 'calc(var(--gw) * 0.015)' }}>
            <span style={{ color: '#ff6b6b' }}>TP{def.stats.throughput}</span>
            <span style={{ color: '#69db7c' }}>AV{def.stats.availability}</span>
          </div>
        )}
      </div>
    </button>
  )
}
