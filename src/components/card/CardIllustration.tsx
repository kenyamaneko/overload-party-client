import type { FactionTheme } from '@/lib/factions'
import { getCardImageUrl } from '@/lib/assets/cardImage'

interface CardIllustrationProps {
  cardId: string
  artNo?: number
  theme: FactionTheme
}

export function CardIllustration({ cardId, artNo = 0, theme }: CardIllustrationProps) {
  return (
    <div
      className="flex items-center justify-center w-full h-full overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at 50% 60%, ${theme.glow} 0%, transparent 65%)`,
      }}
    >
      <img
        src={getCardImageUrl(cardId, artNo)}
        alt=""
        className="w-full h-full object-cover"
        style={{ filter: `drop-shadow(0 4px 16px ${theme.glow})` }}
        loading="lazy"
        draggable={false}
      />
    </div>
  )
}
