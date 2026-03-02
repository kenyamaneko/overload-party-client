const TP_MAX = 1600

interface StatGaugeTPProps {
  value: number
  maxValue?: number
  scalable?: boolean
  size?: 'sm' | 'md'
  label?: string
}

export function StatGaugeTP({ value, maxValue, scalable, size = 'md', label = 'TP' }: StatGaugeTPProps) {
  const isSm = size === 'sm'
  const labelFs = isSm ? 5 : 9
  const labelColor = isSm ? '#ccc' : '#aaa'
  const valFs = isSm ? isSm ? 7 : 9 : 10
  const barH = isSm ? 3 : 4

  if (scalable && maxValue != null && maxValue !== value) {
    const basePct = Math.min((value / TP_MAX) * 100, 100)
    const maxPct = Math.min((maxValue / TP_MAX) * 100, 100)
    return (
      <div className="flex flex-col gap-[2px]" style={{ flex: 1 }}>
        <div className="flex items-baseline justify-between">
          <span style={{ fontSize: labelFs, letterSpacing: 1.5, color: labelColor, fontWeight: 600 }}>{label}</span>
          <div className="flex items-baseline gap-[2px]">
            <span style={{ fontSize: valFs - 1, fontWeight: 700, color: '#999' }}>{value}</span>
            <span style={{ fontSize: valFs - 4, color: '#ffd740' }}>▶</span>
            <span style={{ fontSize: valFs, fontWeight: 800, color: '#ffd740' }}>{maxValue}</span>
          </div>
        </div>
        <div style={{ width: '100%', height: barH, background: 'rgba(255,255,255,0.05)', borderRadius: 1, overflow: 'hidden', position: 'relative' }}>
          <div style={{ height: '100%', borderRadius: 1, position: 'absolute', top: 0, left: 0, width: `${maxPct}%`, background: 'linear-gradient(90deg, #f57f17, #ffd740)', opacity: 0.2 }} />
          <div style={{ height: '100%', borderRadius: 1, position: 'absolute', top: 0, left: 0, width: `${basePct}%`, background: 'linear-gradient(90deg, #f57f17, #ffd740)', boxShadow: '0 0 4px rgba(255,215,64,0.3)' }} />
        </div>
      </div>
    )
  }

  const pct = Math.min((value / TP_MAX) * 100, 100)
  return (
    <div className="flex flex-col gap-[2px]" style={{ flex: 1 }}>
      <div className="flex items-baseline justify-between">
        <span style={{ fontSize: labelFs, letterSpacing: 1.5, color: labelColor, fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: valFs, fontWeight: 800, color: '#ffd740' }}>{value}</span>
      </div>
      <div style={{ width: '100%', height: barH, background: 'rgba(255,255,255,0.05)', borderRadius: 1, overflow: 'hidden', position: 'relative' }}>
        <div style={{ height: '100%', borderRadius: 1, position: 'absolute', top: 0, left: 0, width: `${pct}%`, background: 'linear-gradient(90deg, #f57f17, #ffd740)', boxShadow: '0 0 4px rgba(255,215,64,0.3)' }} />
      </div>
    </div>
  )
}

interface StatGaugeAVProps {
  current: number
  max: number
  size?: 'sm' | 'md'
  label?: string
}

export function StatGaugeAV({ current, max, size = 'md', label = 'AV' }: StatGaugeAVProps) {
  const isSm = size === 'sm'
  const labelFs = isSm ? 5 : 9
  const labelColor = isSm ? '#ccc' : '#aaa'
  const valFs = isSm ? 7 : 10
  const barH = isSm ? 3 : 4
  const pct = max > 0 ? Math.min((current / max) * 100, 100) : 0

  return (
    <div className="flex flex-col gap-[2px]" style={{ flex: 1 }}>
      <div className="flex items-baseline justify-between">
        <span style={{ fontSize: labelFs, letterSpacing: 1.5, color: labelColor, fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: valFs, fontWeight: 800, color: '#69f0ae' }}>
          {current}<span style={{ fontSize: valFs - 2, color: '#ccc', margin: '0 1px' }}>/</span>{max}
        </span>
      </div>
      <div style={{ width: '100%', height: barH, background: 'rgba(255,255,255,0.05)', borderRadius: 1, overflow: 'hidden', position: 'relative' }}>
        <div
          className="transition-all"
          style={{ height: '100%', borderRadius: 1, position: 'absolute', top: 0, left: 0, width: `${pct}%`, background: 'linear-gradient(90deg, #2e7d32, #69f0ae)', boxShadow: '0 0 4px rgba(105,240,174,0.3)' }}
        />
      </div>
    </div>
  )
}

interface SecondaryStatsProps {
  mc: number
  dt: number
  sla: number
  size?: 'sm' | 'md'
}

export function SecondaryStats({ mc, dt, sla, size = 'md' }: SecondaryStatsProps) {
  const isSm = size === 'sm'
  const labelFs = isSm ? 5 : 7
  const valFs = isSm ? 7 : 10

  return (
    <div className="flex justify-center" style={{ gap: isSm ? 6 : 10 }}>
      <div className="flex items-baseline" style={{ gap: isSm ? 1 : 3 }}>
        <span style={{ fontSize: labelFs, letterSpacing: 1, color: '#ccc' }}>MC</span>
        <span style={{ fontSize: valFs, fontWeight: 800, color: '#42a5f5' }}>{mc}</span>
      </div>
      <div className="flex items-baseline" style={{ gap: isSm ? 1 : 3 }}>
        <span style={{ fontSize: labelFs, letterSpacing: 1, color: '#ccc' }}>DT</span>
        <span style={{ fontSize: valFs, fontWeight: 800, color: '#ffa726' }}>{dt}</span>
      </div>
      <div className="flex items-baseline" style={{ gap: isSm ? 1 : 3 }}>
        <span style={{ fontSize: labelFs, letterSpacing: 1, color: '#ccc' }}>SLA</span>
        <span style={{ fontSize: valFs, fontWeight: 800, color: '#b388ff' }}>{sla}</span>
      </div>
    </div>
  )
}
