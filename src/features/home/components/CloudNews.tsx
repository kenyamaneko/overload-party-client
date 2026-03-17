import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/playerStore'

const TAG_STYLES: Record<string, React.CSSProperties> = {
  aws: { color: 'var(--color-op-orange)', background: 'color-mix(in srgb, var(--color-op-orange) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-op-orange) 20%, transparent)' },
  azure: { color: 'var(--color-op-accent)', background: 'color-mix(in srgb, var(--color-op-accent) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-op-accent) 20%, transparent)' },
  gcp: { color: 'var(--color-op-success)', background: 'color-mix(in srgb, var(--color-op-success) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-op-success) 20%, transparent)' },
  topic: { color: 'var(--color-op-purple)', background: 'color-mix(in srgb, var(--color-op-purple) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-op-purple) 20%, transparent)' },
}

const TAG_LABELS: Record<string, string> = {
  aws: 'AWS',
  gcp: 'GCP',
  azure: 'Azure',
  topic: 'TOPIC',
}

export function CloudNews() {
  const { t } = useTranslation('home')
  const cloudNews = usePlayerStore((s) => s.cloudNews)

  if (cloudNews.length === 0) return null

  return (
    <section>
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[10px] tracking-widest text-op-text/40">
          ☁ {t('cloudNews.title')}
        </span>
        <button
          className="text-[9px] text-op-text/40 px-2 py-0.5 border border-op-bg-dark rounded-sm hover:text-op-text/60 hover:border-op-text/30 transition-colors"
        >
          {t('cloudNews.viewAll')}
        </button>
      </div>

      {/* News list */}
      <div className="rounded-lg border border-op-bg-dark overflow-hidden divide-y divide-op-bg-dark">
        {cloudNews.map((item) => (
          <div
            key={item.id}
            className="flex gap-3 items-start px-3.5 py-3 bg-op-bg-darker hover:bg-op-bg-dark/60 transition-colors cursor-pointer"
          >
            <span
              className="text-[7px] font-bold tracking-wider px-1.5 py-0.5 rounded-sm shrink-0 mt-0.5"
              style={TAG_STYLES[item.tag] ?? TAG_STYLES.topic}
            >
              {TAG_LABELS[item.tag] ?? item.tag.toUpperCase()}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-op-text leading-relaxed mb-0.5 line-clamp-2" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                {item.headline}
              </p>
              <span className="text-[8px] text-op-text/30">{item.meta}</span>
            </div>
            <span className="text-[10px] text-op-text/30 shrink-0 mt-0.5">›</span>
          </div>
        ))}
      </div>
    </section>
  )
}
