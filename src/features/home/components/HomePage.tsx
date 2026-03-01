import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/stores/appStore'
import { devLogout } from '@/lib/auth'
import { useHomeData } from '../hooks/useHomeData'
import { PlayerInfoCard } from './PlayerInfoCard'
import { AnnouncementBanner } from './AnnouncementBanner'
import { CloudNews } from './CloudNews'
import { DailyTipCard } from './DailyTipCard'
import { QuickActionBar } from './QuickActionBar'

export function HomePage() {
  const { t } = useTranslation('home')
  useHomeData()
  const setScreen = useAppStore((s) => s.setScreen)
  const navigate = useNavigate()

  function handleLogout() {
    devLogout()
    localStorage.removeItem('op_onboarding_complete')
    setScreen('title')
  }

  return (
    <div className="min-h-screen p-4 space-y-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pt-2 pb-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-extrabold text-op-success">{'>'}_</span>
          <span className="text-[13px] font-extrabold tracking-widest text-white">OVERLOAD PARTY</span>
        </div>
        <button
          onClick={() => navigate('/settings')}
          className="w-9 h-9 rounded-md bg-op-bg-darker border border-op-bg-dark flex items-center justify-center text-base hover:border-op-text/30 transition-colors"
        >
          ⚙
        </button>
      </div>

      {/* Player Info (with daily battle embedded) */}
      <PlayerInfoCard />

      {/* Quick Actions */}
      <QuickActionBar />

      {/* Announcements */}
      <section>
        <h2 className="text-sm font-semibold text-op-text/70 mb-2">{t('announcements')}</h2>
        <AnnouncementBanner />
      </section>

      {/* Cloud News */}
      <CloudNews />

      {/* Daily Tip */}
      <DailyTipCard />
    </div>
  )
}
