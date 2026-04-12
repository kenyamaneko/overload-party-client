import { useTranslation } from 'react-i18next'
import type { CardStats } from '@/types/card'

interface CardStatsTableProps {
  stats: CardStats
}

/** CardStatsTable はカードのステータス一覧テーブルを表示します */
export function CardStatsTable({ stats }: CardStatsTableProps) {
  const { t } = useTranslation('card')

  const isCompute = 'throughput' in stats
  const rows: { key: string; label: string; color: string }[] = [
    ...(isCompute
      ? [{ key: 'throughput', label: t('stats.throughput'), color: 'text-op-accent' }]
      : [{ key: 'yield', label: t('stats.yield'), color: 'text-op-accent' }]),
    { key: 'availability', label: t('stats.availability'), color: 'text-op-success' },
    { key: 'maintenance_cost', label: t('stats.maintenanceCost'), color: 'text-op-warning' },
    { key: 'sla_penalty', label: t('stats.slaPenalty'), color: 'text-op-error' },
  ]
  return (
    <div className="space-y-2">
      {rows.map((row) => {
        const value = (stats as unknown as Record<string, number>)[row.key] ?? 0
        const maxValue = 5
        return (
          <div key={row.key} className="flex items-center gap-3">
            <span className="text-xs text-op-text/60 w-28 shrink-0">{row.label}</span>
            <div className="flex-1 h-2 bg-op-bg-dark rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${row.color.replace('text-', 'bg-')}`}
                style={{ width: `${Math.min((value / maxValue) * 100, 100)}%` }}
              />
            </div>
            <span className={`text-sm font-bold w-6 text-right ${row.color}`}>{value}</span>
          </div>
        )
      })}
    </div>
  )
}
