import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import { PageTransition } from '@/components'
import { DevLoginOverlay } from './DevLoginOverlay'

export function TitleScreen() {
  const { t } = useTranslation('auth')
  const [showLogin, setShowLogin] = useState(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding)
  const setScreen = useAppStore((s) => s.setScreen)

  function handleTap() {
    if (showLogin) return
    if (isAuthenticated) {
      setScreen(hasCompletedOnboarding ? 'home' : 'navigation_story')
    } else {
      setShowLogin(true)
    }
  }

  function handleLoginSuccess() {
    setShowLogin(false)
    setScreen(hasCompletedOnboarding ? 'home' : 'navigation_story')
  }

  return (
    <PageTransition>
      <div
        className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center cursor-pointer select-none"
        onClick={handleTap}
      >
        <h1 className="text-5xl font-bold text-op-primary mb-8 tracking-wider">
          {t('appTitle')}
        </h1>
        <motion.p
          className="text-op-text text-lg"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {t('tapToStart')}
        </motion.p>
        <p className="absolute bottom-6 text-op-text/40 text-xs">
          v{import.meta.env.VITE_APP_VERSION ?? '0.0.0'}
        </p>
      </div>

      <AnimatePresence>
        {showLogin && (
          <DevLoginOverlay
            onClose={() => setShowLogin(false)}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  )
}
