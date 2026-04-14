import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/playerStore'
import type { CloudNewsSource } from '@/types/api'

interface Props {
  open: boolean
  onClose: () => void
}

const SOURCE_STYLES: Record<CloudNewsSource, { color: string; bg: string; border: string; label: string }> = {
  'aws':          { color: '#ff9100', bg: 'rgba(255,145,0,0.08)',  border: 'rgba(255,145,0,0.15)',  label: 'AWS' },
  'azure':        { color: '#7aa2f7', bg: 'rgba(122,162,247,0.08)', border: 'rgba(122,162,247,0.15)', label: 'AZURE' },
  'google-cloud': { color: '#9ece6a', bg: 'rgba(158,206,106,0.08)', border: 'rgba(158,206,106,0.15)', label: 'Google Cloud' },
  'oci':          { color: '#f7768e', bg: 'rgba(247,118,142,0.08)', border: 'rgba(247,118,142,0.15)', label: 'OCI' },
  'other':        { color: '#b388ff', bg: 'rgba(179,136,255,0.08)', border: 'rgba(179,136,255,0.15)', label: 'TOPIC' },
}

/** CloudNewsOverlay はクラウドニュース一覧のオーバーレイを表示します */
export function CloudNewsOverlay({ open, onClose }: Props) {
  const { t } = useTranslation('home')
  const cloudNews = usePlayerStore((s) => s.cloudNews)

  return (
    <>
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
          <div
            className="absolute top-0 left-3 right-0 h-px pointer-events-none z-[2]"
            style={{ background: 'linear-gradient(90deg, rgba(158,206,106,0.7), rgba(158,206,106,0.2), transparent)', animation: 'edge-pulse 2s ease-in-out infinite' }}
          />

          {/* Header */}
          <div className="flex items-center justify-between shrink-0 relative z-[2] px-4 pt-3.5 pb-3 border-b border-op-border">
            <span className="text-[13px] font-extrabold tracking-[3px] text-white">
              {t('cloudNews.title')}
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
            {cloudNews.length === 0 ? (
              <p className="text-[11px] op-text-dim text-center pt-10">
                ニュースはありません
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {cloudNews.map((item) => {
                  const src = SOURCE_STYLES[item.source] ?? SOURCE_STYLES.other
                  return (
                    <div
                      key={item.article_id}
                      className="op-news-item"
                    >
                      <div className="absolute inset-0 clip-sm border border-op-border pointer-events-none" />
                      <div className="flex items-start gap-3">
                        <span
                          className="shrink-0 mt-0.5 clip-xs text-[7px] font-extrabold tracking-[1px] px-[5px] py-0.5"
                          style={{
                            color: src.color,
                            background: src.bg,
                            border: `1px solid ${src.border}`,
                          }}
                        >
                          {src.label}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold text-op-text leading-[1.6] mb-0.5 line-clamp-2">
                            {item.title}
                          </p>
                          <span className="text-[8px] op-text-dim">
                            {item.published_at
                              ? new Date(item.published_at).toLocaleDateString('ja-JP')
                              : new Date(item.fetched_at).toLocaleDateString('ja-JP')}
                          </span>
                        </div>
                      </div>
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
