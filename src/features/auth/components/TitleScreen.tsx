import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import { useNavigationStore, type NavigationStage } from '@/stores/navigationStore'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'
import { PageTransition } from '@/components'
import { DevLoginOverlay } from './DevLoginOverlay'
import { useAssetSync } from '../hooks/useAssetSync'
import type { OnboardingStatus } from '@kenyamaneko/overload-party-api-account'

/** resumeStageMap は account の onboarding_status を
 * クライアント側のオンボード演出 stage 番号に対応付ける。
 * `completed` は演出を再生せずホームへ遷移するため map 対象外。
 */
const resumeStageMap: Record<Exclude<OnboardingStatus, 'completed'>, NavigationStage> = {
  not_started: 1,
  name_set: 4,
  faction_set: 5,
}

/** TitleScreen はタイトル画面を表示します */
export function TitleScreen() {
  const { t } = useTranslation('auth')
  const [isLoginVisible, setIsLoginVisible] = useState(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const setScreen = useAppStore((s) => s.setScreen)
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete)
  const setStage = useNavigationStore((s) => s.setStage)
  const { status, progress } = useAssetSync()

  const isReady = status === 'ready' || status === 'error'

  /** resumeOrEnter は account.Player.onboarding_status に従って次の画面・演出 stage に
   * 遷移する。クライアントの localStorage フラグは UX キャッシュに過ぎず、
   * account を SSoT として真偽を取り直す。
   */
  async function resumeOrEnter() {
    const res = await api.getPlayer()
    if (!res.ok || !res.data) {
      console.error('[TitleScreen] getPlayer failed:', res.error)
      showErrorDialog('common:loadFailed', res.error ?? 'common:loadFailedDetail')
      return
    }
    const status = res.data.onboarding_status
    if (status === 'completed') {
      setOnboardingComplete()
      return
    }
    setStage(resumeStageMap[status])
    setScreen('navigation_story')
  }

  function handleTap() {
    if (!isReady || isLoginVisible) return
    if (isAuthenticated) {
      void resumeOrEnter()
    } else {
      setIsLoginVisible(true)
    }
  }

  function handleLoginSuccess() {
    setIsLoginVisible(false)
    void resumeOrEnter()
  }

  return (
    <PageTransition>
      <div
        data-testid="title-tap"
        className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center cursor-pointer select-none"
        onClick={handleTap}
      >
        <h1 className="text-5xl font-bold text-op-primary mb-8 tracking-wider">
          {t('appTitle')}
        </h1>

        {status === 'checking' && (
          <p className="text-op-text/60 text-sm">{t('checkingUpdates')}</p>
        )}

        {status === 'downloading' && (
          <div className="flex flex-col items-center gap-2">
            <p className="text-op-text/60 text-sm">
              {t('downloadingAssets', { current: progress.current, total: progress.total })}
            </p>
            <div className="w-48 h-1.5 bg-op-text/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-op-primary rounded-full transition-all duration-200"
                style={{ width: progress.total > 0 ? `${(progress.current / progress.total) * 100}%` : '0%' }}
              />
            </div>
          </div>
        )}

        {status === 'error' && (
          <p className="text-op-warning text-sm mb-2">{t('assetSyncFailed')}</p>
        )}

        {isReady && (
          <motion.p
            data-testid="title-ready"
            className="text-op-text text-lg"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {t('tapToStart')}
          </motion.p>
        )}

        <p className="absolute bottom-6 text-op-text/40 text-xs">
          v{import.meta.env.VITE_APP_VERSION ?? '0.0.0'}
        </p>
      </div>

      <AnimatePresence>
        {isLoginVisible && (
          <DevLoginOverlay
            onClose={() => setIsLoginVisible(false)}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  )
}
