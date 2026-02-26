import { useGW } from '@/contexts/GameSizeContext'

/** Card width as ratio of game width */
const CARD_W_RATIO = 0.162
/** Card aspect ratio (height / width) */
const CARD_ASPECT = 1.4

interface OpponentHandProps {
  count: number
}

/**
 * Opponent's hand displayed as face-down cards in a fan,
 * flipped 180° on X-axis (upside-down fan opening toward the top).
 */
export function OpponentHand({ count }: OpponentHandProps) {
  const gw = useGW()

  if (count === 0) return null

  const totalSpread = Math.min(count * 10, 40)
  const totalOffset = Math.min(count * 0.035, 0.175) // ratio of gw
  const cardW = gw * CARD_W_RATIO
  const cardH = cardW * CARD_ASPECT

  return (
    <div
      className="relative h-full overflow-visible"
      style={{ transform: 'scaleY(-1)' }}
    >
      {Array.from({ length: count }, (_, i) => {
        const center = (count - 1) / 2
        const offset = i - center
        const angle = count > 1 ? offset * (totalSpread / (count - 1)) : 0
        const xShift = count > 1 ? offset * (totalOffset / (count - 1)) * gw : 0
        const yShift = Math.abs(offset) * gw * 0.015

        return (
          <div
            key={i}
            className="absolute"
            style={{
              left: `calc(50% - ${cardW / 2}px + ${xShift}px)`,
              bottom: `${-cardH + gw * 0.16 - yShift}px`,
              zIndex: i + 1,
              transform: `rotate(${angle}deg)`,
              transformOrigin: 'bottom center',
            }}
          >
            {/* Face-down card */}
            <div
              className="overflow-hidden"
              style={{
                width: cardW,
                height: cardH,
                borderRadius: gw * 0.013,
                background: 'linear-gradient(135deg, #1a1e2e 0%, #252a3a 50%, #1a1e2e 100%)',
                border: '1px solid rgba(0,200,255,0.2)',
                boxShadow: 'inset 0 0 15px rgba(0,200,255,0.05)',
              }}
            >
              <div className="w-full h-full flex items-center justify-center">
                <div
                  className="rounded-sm border"
                  style={{
                    width: cardW * 0.58,
                    height: cardH * 0.62,
                    borderColor: 'rgba(0,200,255,0.15)',
                    background: `
                      repeating-linear-gradient(
                        45deg,
                        transparent,
                        transparent 3px,
                        rgba(0,200,255,0.04) 3px,
                        rgba(0,200,255,0.04) 6px
                      )
                    `,
                  }}
                />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
