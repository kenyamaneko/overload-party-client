import type { FactionTheme } from '@/lib/factions'
import { getCardTypeIcon } from '@/lib/cardTypes'

interface CardIllustrationProps {
  cardType: string
  theme: FactionTheme
  size?: 'sm' | 'md'
}

export function CardIllustration({ cardType, theme, size = 'md' }: CardIllustrationProps) {
  const iconSize = size === 'sm' ? 28 : 52

  return (
    <div
      className="flex items-center justify-center w-full h-full"
      style={{
        background: `radial-gradient(ellipse at 50% 60%, ${theme.glow} 0%, transparent 65%)`,
      }}
    >
      <span
        style={{
          fontSize: iconSize,
          filter: `drop-shadow(0 4px 16px ${theme.glow})`,
        }}
      >
        {getCardTypeIcon(cardType)}
      </span>
    </div>
  )
}
