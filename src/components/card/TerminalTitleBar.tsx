import type { FactionTheme } from '@/lib/factions'
import { mixHexColor } from './colorUtils'

interface TerminalTitleBarProps {
  filename: string
  theme: FactionTheme
  size?: 'sm' | 'md'
}

export function TerminalTitleBar({ filename, theme, size = 'md' }: TerminalTitleBarProps) {
  const isSm = size === 'sm'
  const dotSize = isSm ? 4 : 7
  const dotGap = isSm ? 2 : 4
  const fontSize = isSm ? 6 : 9
  const height = isSm ? 14 : 22
  const px = isSm ? 6 : 10

  // Mix primary 10% into surface for enhanced faction visibility
  const titlebarBg = mixHexColor(theme.primary, theme.surface, 0.1)

  return (
    <div
      className="flex items-center justify-between w-full h-full"
      style={{
        padding: `0 ${px}px`,
        background: titlebarBg,
        borderBottom: `1px solid ${theme.border}`,
      }}
    >
      <div className="flex" style={{ gap: dotGap }}>
        <span style={{ width: dotSize, height: dotSize, borderRadius: '50%', background: '#ff5f57', display: 'block' }} />
        <span style={{ width: dotSize, height: dotSize, borderRadius: '50%', background: '#ffbd2e', display: 'block' }} />
        <span style={{ width: dotSize, height: dotSize, borderRadius: '50%', background: '#28c840', display: 'block' }} />
      </div>
      <span
        className="font-mono"
        style={{ fontSize, color: theme.secondary, opacity: 0.6, letterSpacing: 0.5 }}
      >
        {filename}
      </span>
    </div>
  )
}
