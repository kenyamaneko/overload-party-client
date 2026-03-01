import { getCardTypeBadgeColor } from '@/lib/cardTypes'

interface CardTypeBadgeProps {
  cardType: string
  size?: 'sm' | 'md'
}

export function CardTypeBadge({ cardType, size = 'md' }: CardTypeBadgeProps) {
  const color = getCardTypeBadgeColor(cardType)
  const fontSize = size === 'sm' ? 5 : 9

  return (
    <span
      className="font-semibold shrink-0"
      style={{
        fontSize,
        letterSpacing: 1,
        padding: size === 'sm' ? '1px 3px' : '4px 6px',
        borderRadius: 3,
        background: `${color}26`,
        color,
        border: `1px solid ${color}4D`,
      }}
    >
      {cardType}
    </span>
  )
}
