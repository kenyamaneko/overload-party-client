import type { FactionTheme } from '@/lib/factions'

interface FactionStripeProps {
  faction: string
  theme: FactionTheme
  height?: number
}

export function FactionStripe({ faction, theme, height = 3 }: FactionStripeProps) {
  const isSugar = faction === 'Sugar'
  const background = isSugar
    ? 'linear-gradient(90deg, transparent 0%, #ea4335 15%, #fbbc05 35%, #4caf50 55%, #4285f4 75%, transparent 100%)'
    : `linear-gradient(90deg, transparent 0%, ${theme.primary} 20%, ${theme.secondary} 50%, ${theme.primary} 80%, transparent 100%)`

  return (
    <div
      className="shrink-0"
      style={{
        height,
        background,
        opacity: 0.9,
      }}
    />
  )
}
