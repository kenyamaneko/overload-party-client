import { useTranslation } from 'react-i18next'
import { BackButton } from '@/components/BackButton'
import { useSettingsStore } from '@/stores/settingsStore'
import { useAppStore } from '@/stores/appStore'
import { devLogout } from '@/lib/auth'
import { SettingsSection } from './SettingsSection'
import { SettingsToggle } from './SettingsToggle'

/** SettingsPage は設定画面を表示します */
export function SettingsPage() {
  const { t } = useTranslation('settings')
  const bgmVolume = useSettingsStore((s) => s.bgmVolume)
  const seVolume = useSettingsStore((s) => s.seVolume)
  const language = useSettingsStore((s) => s.language)
  const notifications = useSettingsStore((s) => s.isNotificationsEnabled)
  const setBgmVolume = useSettingsStore((s) => s.setBgmVolume)
  const setSeVolume = useSettingsStore((s) => s.setSeVolume)
  const setLanguage = useSettingsStore((s) => s.setLanguage)
  const setNotifications = useSettingsStore((s) => s.setNotifications)
  const setScreen = useAppStore((s) => s.setScreen)

  function handleLogout() {
    devLogout()
    localStorage.removeItem('op_onboarding_complete')
    setScreen('title')
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div style={{ marginBottom: 6 }}>
        <BackButton />
      </div>
      <h1 className="text-lg font-bold text-op-primary pt-2">{t('pageTitle')}</h1>

      {/* Audio */}
      <SettingsSection title={t('audio.title')}>
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-op-text">{t('audio.bgmVolume')}</span>
            <span className="text-xs text-op-text/40">{Math.round(bgmVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={bgmVolume}
            onChange={(e) => setBgmVolume(Number(e.target.value))}
            className="w-full accent-op-accent"
          />
        </div>
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-op-text">{t('audio.seVolume')}</span>
            <span className="text-xs text-op-text/40">{Math.round(seVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={seVolume}
            onChange={(e) => setSeVolume(Number(e.target.value))}
            className="w-full accent-op-accent"
          />
        </div>
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection title={t('notifications.title')}>
        <SettingsToggle
          label={t('notifications.push')}
          isEnabled={notifications}
          onChange={setNotifications}
        />
      </SettingsSection>

      {/* Language */}
      <SettingsSection title={t('language.title')}>
        <div className="px-4 py-3 flex gap-2">
          {(['ja', 'en'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-4 py-1.5 clip-sm text-sm font-semibold transition-colors ${
                language === lang
                  ? 'bg-op-accent text-white'
                  : 'bg-op-bg-dark text-op-text/50 hover:text-op-text'
              }`}
            >
              {lang === 'ja' ? '日本語' : 'English'}
            </button>
          ))}
        </div>
      </SettingsSection>

      {/* App Info */}
      <SettingsSection title={t('appInfo.title')}>
        <div className="px-4 py-3 flex justify-between text-sm">
          <span className="text-op-text/60">{t('appInfo.version')}</span>
          <span className="text-op-text">{import.meta.env.VITE_APP_VERSION ?? '0.1.0'}</span>
        </div>
        <div className="px-4 py-3 flex justify-between text-sm">
          <span className="text-op-text/60">{t('appInfo.build')}</span>
          <span className="text-op-text/40">MVP</span>
        </div>
      </SettingsSection>

      {/* Account */}
      <SettingsSection title={t('account.title')}>
        <button
          onClick={handleLogout}
          className="w-full text-left px-4 py-3 text-sm text-op-error hover:bg-op-error/5 transition-colors"
        >
          {t('common:logout')}
        </button>
      </SettingsSection>
    </div>
  )
}
