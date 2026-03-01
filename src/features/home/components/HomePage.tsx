import { useTranslation } from 'react-i18next'
import { useAppStore } from '@/stores/appStore'
import { devLogout } from '@/lib/auth'
import { useHomeData } from '../hooks/useHomeData'
import { PlayerInfoCard } from './PlayerInfoCard'
import { AnnouncementBanner } from './AnnouncementBanner'
import { DailyBattleCard } from './DailyBattleCard'
import { DailyTipCard } from './DailyTipCard'
import { QuickActionBar } from './QuickActionBar'

export function HomePage() {
  const { t } = useTranslation('home')
  useHomeData()
  const setScreen = useAppStore((s) => s.setScreen)

  function handleLogout() {
    devLogout()
    localStorage.removeItem('op_onboarding_complete')
    setScreen('title')
  }

  return (
    <div className="min-h-screen p-4 space-y-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <h1 className="text-lg font-bold text-op-primary">OVERLOAD PARTY</h1>
        <button
          onClick={handleLogout}
          className="text-xs text-op-text/40 hover:text-op-text/70 transition-colors"
        >
          {t('common:logout')}
        </button>
      </div>

      {/* Player Info */}
      <PlayerInfoCard />

      {/* Daily Battle Count */}
      <DailyBattleCard />

      {/* Quick Actions */}
      <QuickActionBar />

      {/* Announcements */}
      <section>
        <h2 className="text-sm font-semibold text-op-text/70 mb-2">{t('announcements')}</h2>
        <AnnouncementBanner />
      </section>

      {/* Daily Tip */}
      <DailyTipCard />
    </div>
  )
}
