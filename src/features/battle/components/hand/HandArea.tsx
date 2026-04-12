import type { UndeployedCard } from '@/types/game'
import { useGW } from '@/hooks/useGW'
import { HandCard } from './HandCard'

/** Card width as ratio of game width */
const CARD_W_RATIO = 0.162

interface HandAreaProps {
  cards: UndeployedCard[]
  selectedId: string | null
  actionableIds?: Set<string>
  onCardSelect: (instanceId: string) => void
  onCardLongPress?: (instanceId: string) => void
}

/** HandArea はプレイヤーの手札エリアを表示します */
export function HandArea({ cards, selectedId, actionableIds, onCardSelect, onCardLongPress }: HandAreaProps) {
  const gw = useGW()

  const count = cards.length
  const totalSpread = Math.min(count * 10, 40)
  const totalOffset = Math.min(count * 0.035, 0.175) // ratio of gw
  const halfCardW = CARD_W_RATIO / 2

  return (
    <div
      className="relative h-full"
      style={{ background: 'transparent' }}
    >
      {/* Semi-transparent backdrop */}
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: '80%',
          background: 'linear-gradient(to top, rgba(10,14,26,0.85) 60%, transparent 100%)',
        }}
      />

      {count === 0 ? (
        <p
          className="relative text-center"
          style={{ paddingTop: gw * 0.06, fontSize: gw * 0.03, color: 'rgba(0,200,255,0.2)' }}
        >
          No cards in hand
        </p>
      ) : (
        <div className="relative w-full h-full">
          {cards.map((card, i) => {
            const center = (count - 1) / 2
            const offset = i - center
            const angle = count > 1 ? offset * (totalSpread / (count - 1)) : 0
            const xShift = count > 1 ? offset * (totalOffset / (count - 1)) * gw : 0
            const yShift = Math.abs(offset) * gw * 0.015
            const isSelected = selectedId === card.instanceID
            // 選択カードの z-index は変えない（実際の手札と同様、持ち上がるが手前には来ない）
            const zIndex = i + 1
            const liftY = isSelected ? gw * -0.05 : 0

            return (
              <div
                key={card.instanceID}
                className="absolute transition-[transform,z-index] duration-300"
                style={{
                  left: `calc(50% - ${halfCardW * gw}px + ${xShift}px)`,
                  bottom: `${gw * 0.02 - yShift}px`,
                  zIndex,
                  transform: `rotate(${angle}deg) translateY(${liftY}px)`,
                  transformOrigin: 'bottom center',
                }}
              >
                <HandCard
                  card={card}
                  isSelected={isSelected}
                  isActionable={actionableIds?.has(card.instanceID) ?? false}
                  onSelect={onCardSelect}
                  onLongPress={onCardLongPress}
                />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
