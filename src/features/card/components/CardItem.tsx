import { useNavigate } from 'react-router-dom'
import type { CardDefinition } from '@/types/card'
import { useCardStore } from '@/stores/cardStore'

const factionGradient: Record<string, string> = {
  sws: 'linear-gradient(135deg, #1a5276 0%, #0e86d4 50%, #21c8f6 100%)',
  aozora: 'linear-gradient(135deg, #064e3b 0%, #059669 50%, #34d399 100%)',
  guruguru: 'linear-gradient(135deg, #5b21b6 0%, #8b5cf6 50%, #c084fc 100%)',
  miracle: 'linear-gradient(135deg, #7b341e 0%, #e8590c 50%, #ffa94d 100%)',
  neutral: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #64748b 100%)',
}

const factionBorder: Record<string, string> = {
  sws: 'rgba(33, 200, 246, 0.5)',
  aozora: 'rgba(52, 211, 153, 0.5)',
  guruguru: 'rgba(192, 132, 252, 0.5)',
  miracle: 'rgba(255, 169, 77, 0.5)',
  neutral: 'rgba(100, 116, 139, 0.4)',
}

const typeIcons: Record<string, string> = {
  resource: '🖥️',
  support: '🛡️',
  action: '⚡',
}

interface CardItemProps {
  card: CardDefinition
}

export function CardItem({ card }: CardItemProps) {
  const navigate = useNavigate()
  const owned = useCardStore((s) => s.isOwned(card.card_no))
  const count = useCardStore((s) => s.ownedCount(card.card_no))
  const faction = card.faction ?? 'neutral'

  return (
    <button
      onClick={() => navigate(`/cards/${card.card_no}`)}
      className={`w-full aspect-[1/1.4] rounded-[8px] overflow-hidden flex flex-col relative active:scale-95 transition-[transform,opacity] ${
        owned ? 'opacity-100' : 'opacity-40'
      }`}
      style={{
        background: factionGradient[faction] ?? factionGradient.neutral,
        border: `1.5px solid ${factionBorder[faction] ?? factionBorder.neutral}`,
        boxShadow: 'inset 0 0 15px rgba(255,255,255,0.08)',
      }}
    >
      {/* Cost badge */}
      <div className="absolute top-1 left-1 w-5 h-5 rounded-full bg-black/50 border border-white/30 flex items-center justify-center">
        <span className="text-[9px] font-black text-white">{card.stats.deploy_cost}</span>
      </div>

      {/* Owned badge */}
      {owned && (
        <span className="absolute top-1 right-1 text-[8px] bg-black/50 text-white px-1 rounded border border-white/20">
          x{count}
        </span>
      )}

      {/* Illustration area — top half */}
      <div className="flex-1 flex items-center justify-center">
        <span className="text-2xl" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.3))' }}>
          {typeIcons[card.card_type] ?? '❓'}
        </span>
      </div>

      {/* Info area — bottom half */}
      <div className="flex-1 bg-black/30 px-1.5 py-1 flex flex-col justify-between text-left">
        <h3 className="text-[9px] font-bold text-white leading-tight truncate" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
          {card.card_name}
        </h3>
        <div className="flex items-center gap-1.5 text-[7px]">
          {card.card_type === 'resource' && (
            <>
              <span style={{ color: '#ff6b6b' }}>TP{card.stats.throughput}</span>
              <span style={{ color: '#69db7c' }}>AV{card.stats.availability}</span>
            </>
          )}
        </div>
        <span className="text-[7px] text-white/30">#{card.card_no}</span>
      </div>
    </button>
  )
}
