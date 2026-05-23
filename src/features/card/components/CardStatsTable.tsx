import { useTranslation } from 'react-i18next'
import type { CardStats } from '@/types/card'

interface CardStatsTableProps {
  stats: CardStats
}

interface StatRow {
  label: string
  value: number
  color: string
}

const MAX_VALUE = 5

/** CardStatsTable はカードのステータス一覧テーブルを表示します */
export function CardStatsTable({ stats }: CardStatsTableProps) {
  const { t } = useTranslation('card')

  const headlineStat: StatRow = 'throughput' in stats
    ? { label: t('stats.throughput'), value: stats.throughput, color: 'text-op-accent' }
    : { label: t('stats.yield'), value: stats.yield, color: 'text-op-accent' }
  const rows: StatRow[] = [
    headlineStat,
    { label: t('stats.availability'), value: stats.availability, color: 'text-op-success' },
    { label: t('stats.maintenanceCost'), value: stats.maintenance_cost, color: 'text-op-warning' },
    { label: t('stats.slaPenalty'), value: stats.sla_penalty, color: 'text-op-error' },
  ]
  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-3">
          <span className="text-xs text-op-text/60 w-28 shrink-0">{row.label}</span>
          <div className="flex-1 h-2 bg-op-bg-dark rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${row.color.replace('text-', 'bg-')}`}
              style={{ width: `${Math.min((row.value / MAX_VALUE) * 100, 100)}%` }}
            />
          </div>
          <span className={`text-sm font-bold w-6 text-right ${row.color}`}>{row.value}</span>
        </div>
      ))}
    </div>
  )
}
