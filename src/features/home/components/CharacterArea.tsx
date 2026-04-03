import { usePlayerStore } from '@/stores/playerStore'

const FACTION_COLORS: Record<string, { color: string; glow: string }> = {
  SHE:    { color: '#3b82f6', glow: 'rgba(59,130,246,0.08)' },
  Tenki:  { color: '#38bdf8', glow: 'rgba(56,189,248,0.08)' },
  Sugar:  { color: '#a78bfa', glow: 'rgba(167,139,250,0.08)' },
  Tuners: { color: '#f472b6', glow: 'rgba(244,114,182,0.08)' },
}

const DEFAULT_FACTION = { color: '#3b82f6', glow: 'rgba(59,130,246,0.08)' }

export function CharacterArea() {
  const player = usePlayerStore((s) => s.player)
  const faction = player?.selected_faction
  const fc = (faction ? FACTION_COLORS[faction] : null) ?? DEFAULT_FACTION

  return (
    <div className="flex-1 relative overflow-hidden z-[1]">
      {/* Glow */}
      <div
        className="absolute bottom-0 right-5 w-[200px] h-[280px] pointer-events-none transition-[background] duration-600"
        style={{
          background: `radial-gradient(ellipse at 60% 80%, ${fc.glow} 0%, transparent 70%)`,
        }}
      />

      {/* Character placeholder (colored rectangle) */}
      <div
        className="absolute bottom-5 right-6 w-[200px] h-[220px] clip-md animate-[char-float_3.5s_ease-in-out_infinite]"
        style={{
          background: `${fc.color}08`,
          border: `1px solid ${fc.color}20`,
        }}
      >
        {/* Inner decorative lines */}
        <div className="absolute inset-3 pointer-events-none" style={{ border: `1px dashed ${fc.color}15` }} />
        <div
          className="absolute top-4 left-1/2 -translate-x-1/2 text-[8px] font-bold tracking-[1px] font-mono"
          style={{ color: `${fc.color}50` }}
        >
          CHARACTER
        </div>
      </div>

      {/* Faction indicator lines (bottom-left) */}
      <div className="absolute bottom-7 left-4 flex flex-col gap-0.5 opacity-60">
        <div className="w-10 h-px" style={{ background: fc.color }} />
        <div className="w-7 h-px opacity-50" style={{ background: fc.color }} />
        <div className="w-4 h-px opacity-25" style={{ background: fc.color }} />
      </div>
    </div>
  )
}
