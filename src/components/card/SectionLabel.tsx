import type { FactionTheme } from '@/lib/factions'

interface SectionLabelProps {
  label: string
  theme: FactionTheme
}

export function SectionLabel({ label, theme }: SectionLabelProps) {
  return (
    <div className="relative shrink-0" style={{ borderTop: `1px solid ${theme.border}` }}>
      <span
        className="absolute whitespace-nowrap"
        style={{
          top: -1,
          left: 10,
          transform: 'translateY(-50%)',
          background: theme.bg,
          padding: '0 5px',
          fontSize: 7,
          letterSpacing: 2,
          color: theme.primary,
          opacity: 0.7,
        }}
      >
        {label}
      </span>
    </div>
  )
}
