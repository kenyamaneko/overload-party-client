import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/playerStore'

interface Props {
  open: boolean
  onClose: () => void
}

const TYPE_COLORS: Record<string, { accent: string; bg: string; border: string }> = {
  info:        { accent: '#7aa2f7', bg: 'rgba(122,162,247,0.06)', border: 'rgba(122,162,247,0.15)' },
  warning:     { accent: '#9ece6a', bg: 'rgba(158,206,106,0.06)', border: 'rgba(158,206,106,0.15)' },
  maintenance: { accent: '#e0af68', bg: 'rgba(224,175,104,0.06)', border: 'rgba(224,175,104,0.15)' },
}

export function AnnouncementsOverlay({ open, onClose }: Props) {
  const { t } = useTranslation('home')
  const announcements = usePlayerStore((s) => s.announcements)

  return (
    <>
      {/* Backdrop */}
      <div
        className={`absolute inset-0 z-20 bg-[rgba(8,9,18,0.4)] transition-opacity duration-200 ease-out ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`absolute inset-0 z-30 flex flex-col pt-12 px-3 pb-16 transition-all duration-200 ease-out ${
          open
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none translate-y-2.5'
        }`}
      >
        <div className="relative flex-1 flex flex-col overflow-hidden clip-btn backdrop-blur-xl" style={{ background: 'rgba(14,16,32,0.7)' }}>
          {/* Border */}
          <div className="absolute inset-0 clip-btn border-[3px] border-op-label pointer-events-none z-[1]" />
          {/* Top edge */}
          <div
            className="absolute top-0 left-3 right-0 h-px pointer-events-none z-[2]"
            style={{ background: 'linear-gradient(90deg, rgba(122,162,247,0.7), rgba(122,162,247,0.2), transparent)', animation: 'edge-pulse 2s ease-in-out infinite' }}
          />

          {/* Header */}
          <div className="flex items-center justify-between shrink-0 relative z-[2] px-4 pt-3.5 pb-3 border-b border-op-border">
            <span className="text-[13px] font-extrabold tracking-[3px] text-white">
              {t('announcements')}
            </span>
            <button
              onClick={onClose}
              className="op-close-btn"
            >
              ×
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3">
            {announcements.length === 0 ? (
              <p className="text-[11px] op-text-dim text-center pt-10">
                お知らせはありません
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {announcements.map((ann) => {
                  const tc = TYPE_COLORS[ann.type] ?? { accent: '#7aa2f7', bg: 'rgba(122,162,247,0.06)', border: 'rgba(122,162,247,0.15)' }
                  return (
                    <div
                      key={ann.id}
                      className="relative clip-sm px-3.5 py-3"
                      style={{ background: tc.bg }}
                    >
                      <div
                        className="absolute inset-0 clip-sm pointer-events-none"
                        style={{ border: `1px solid ${tc.border}` }}
                      />
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[8px] font-extrabold tracking-[1px]" style={{ color: tc.accent }}>
                          {t(`announcementBadge.${ann.type}`, ann.type.toUpperCase())}
                        </span>
                        <span className="text-[9px] op-text-dim">
                          {new Date(ann.published_at).toLocaleDateString('ja-JP')}
                        </span>
                      </div>
                      <h3 className="text-xs font-extrabold text-op-text mb-1">
                        {ann.title}
                      </h3>
                      <p className="text-[10px] op-text-muted leading-[1.7]">
                        {ann.body}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
