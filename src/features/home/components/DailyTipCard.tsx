import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/playerStore'

export function DailyTipCard() {
  const { t } = useTranslation('home')
  const tip = usePlayerStore((s) => s.dailyTip)

  if (!tip) return null

  return (
    <div className="bg-op-bg-darker rounded-xl p-4 border border-op-accent/20">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-op-accent text-sm font-bold">{t('tip.label')}</span>
        <span className="text-xs text-op-text/40">{t('tip.subtitle')}</span>
      </div>
      <p className="text-sm text-op-text/80 leading-relaxed">{tip.text}</p>
    </div>
  )
}
