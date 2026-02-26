import { usePlayerStore } from '@/stores/playerStore'

const typeStyles: Record<string, string> = {
  info: 'border-op-accent/40 bg-op-accent/5',
  event: 'border-op-success/40 bg-op-success/5',
  maintenance: 'border-op-warning/40 bg-op-warning/5',
}

const typeBadge: Record<string, { label: string; color: string }> = {
  info: { label: 'INFO', color: 'text-op-accent' },
  event: { label: 'EVENT', color: 'text-op-success' },
  maintenance: { label: 'MAINT', color: 'text-op-warning' },
}

export function AnnouncementBanner() {
  const announcements = usePlayerStore((s) => s.announcements)

  if (announcements.length === 0) return null

  return (
    <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
      {announcements.map((ann) => {
        const badge = typeBadge[ann.type] ?? { label: 'INFO', color: 'text-op-accent' }
        return (
          <div
            key={ann.id}
            className={`flex-shrink-0 w-64 rounded-lg border p-3 ${typeStyles[ann.type] ?? typeStyles.info}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-bold ${badge.color}`}>{badge.label}</span>
              <span className="text-xs text-op-text/40">
                {new Date(ann.createdAt).toLocaleDateString('ja-JP')}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-op-text mb-1 line-clamp-1">{ann.title}</h3>
            <p className="text-xs text-op-text/60 line-clamp-2">{ann.body}</p>
          </div>
        )
      })}
    </div>
  )
}
