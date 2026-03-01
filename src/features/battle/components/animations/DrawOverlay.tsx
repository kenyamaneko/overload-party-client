import { CardBack } from '@/components/card'

interface DrawOverlayProps {
  drawCount: number
}

/**
 * Overlay that shows card-back(s) sliding from deck area to hand area
 * when cards are drawn. Fully pointer-events-none so it doesn't block interaction.
 */
export function DrawOverlay({ drawCount }: DrawOverlayProps) {
  return (
    <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
      {Array.from({ length: drawCount }, (_, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            // Start from center-right (deck area) and animate down to hand area
            right: 'calc(var(--gw) * 0.08)',
            top: '40%',
            width: 'var(--card-w)',
            height: 'var(--card-h)',
            animation: `card-draw 0.5s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.1}s forwards`,
          }}
        >
          <CardBack size="sm" className="w-full h-full" />
        </div>
      ))}
    </div>
  )
}
