import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useWSConnection } from '@/hooks/useWSConnection'
import { useAudio } from '@/hooks/useAudio'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import { AppShell, GameScreenContainer, LoadingSpinner } from '@/components'
import { ErrorDialog } from '@/components/ErrorDialog'
import {
  SplashScreen,
  MaintenanceScreen,
  ForceUpdateScreen,
  TitleScreen,
  SignupScreen,
  PasswordResetScreen,
} from '@/features/auth/components'
import { GameBackground } from '@/components/GameBackground'
import { NavigationStoryPage } from '@/features/navigation/components'
import { HomePage } from '@/features/home/components/HomePage'

// Lazy-loaded pages for code splitting
const DevPage = lazy(() => import('@/features/home/components/DevPage').then((m) => ({ default: m.DevPage })))
const CardListPage = lazy(() => import('@/features/card/components/CardListPage').then((m) => ({ default: m.CardListPage })))
const CardDetailPage = lazy(() => import('@/features/card/components/CardDetailPage').then((m) => ({ default: m.CardDetailPage })))
const DeckListPage = lazy(() => import('@/features/card/components/DeckListPage').then((m) => ({ default: m.DeckListPage })))
const DeckEditPage = lazy(() => import('@/features/card/components/DeckEditPage').then((m) => ({ default: m.DeckEditPage })))
const BattleTopPage = lazy(() => import('@/features/battle/components/BattleTopPage').then((m) => ({ default: m.BattleTopPage })))
const DeckSelectPage = lazy(() => import('@/features/battle/components/DeckSelectPage').then((m) => ({ default: m.DeckSelectPage })))
const NpcFactionSelectPage = lazy(() => import('@/features/battle/components/NpcFactionSelectPage').then((m) => ({ default: m.NpcFactionSelectPage })))
const BattleFieldPage = lazy(() => import('@/features/battle/components/BattleFieldPage').then((m) => ({ default: m.BattleFieldPage })))
const MatchmakingPage = lazy(() => import('@/features/matchmaking/components/MatchmakingPage').then((m) => ({ default: m.MatchmakingPage })))
const BattleResultPage = lazy(() => import('@/features/result/components/BattleResultPage').then((m) => ({ default: m.BattleResultPage })))
const SpectateListPage = lazy(() => import('@/features/spectate/components/SpectateListPage').then((m) => ({ default: m.SpectateListPage })))
const SpectatingPage = lazy(() => import('@/features/spectate/components/SpectatingPage').then((m) => ({ default: m.SpectatingPage })))
const ShopPage = lazy(() => import('@/features/shop/components/ShopPage').then((m) => ({ default: m.ShopPage })))
const ShopDetailPage = lazy(() => import('@/features/shop/components/ShopDetailPage').then((m) => ({ default: m.ShopDetailPage })))
const SettingsPage = lazy(() => import('@/features/settings/components/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const RulebookPage = lazy(() => import('@/features/settings/components/RulebookPage').then((m) => ({ default: m.RulebookPage })))
const ScenarioListPage = lazy(() => import('@/features/story/components/ScenarioListPage').then((m) => ({ default: m.ScenarioListPage })))
const StoryPage = lazy(() => import('@/features/story/components/StoryPage').then((m) => ({ default: m.StoryPage })))

function LazyFallback() {
  return (
    <div className="h-full flex items-center justify-center relative z-[1]">
      <LoadingSpinner />
    </div>
  )
}

function OnboardingFlow() {
  const screen = useAppStore((s) => s.screen)

  return (
    <AnimatePresence mode="wait">
      {screen === 'splash' && <SplashScreen key="splash" />}
      {screen === 'maintenance' && <MaintenanceScreen key="maintenance" />}
      {screen === 'force_update' && <ForceUpdateScreen key="force_update" />}
      {screen === 'title' && <TitleScreen key="title" />}
      {screen === 'signup' && <SignupScreen key="signup" />}
      {screen === 'password_reset' && <PasswordResetScreen key="password_reset" />}
      {screen === 'navigation_story' && <NavigationStoryPage key="navigation" />}
      {screen === 'home' && <Navigate to="/home" replace />}
    </AnimatePresence>
  )
}

function AppContent() {
  useWSConnection()
  useAudio()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding)
  const screen = useAppStore((s) => s.screen)

  return (
    <div className="h-full relative">
      <GameBackground />
      <Suspense fallback={<LazyFallback />}>
        <Routes>
        {/* Onboarding flow — shown until onboarding completes */}
        <Route
          path="/"
          element={
            isAuthenticated && hasCompletedOnboarding && screen === 'home'
              ? <Navigate to="/home" replace />
              : <OnboardingFlow />
          }
        />

        {/* Authenticated routes — only registered when logged in.
            When not authenticated, these don't exist so the catch-all
            redirects to "/" which shows the onboarding flow. */}
        {isAuthenticated ? (
          <>
            {/* Main app routes */}
            <Route element={<AppShell />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/decks" element={<DeckListPage />} />
              <Route path="/decks/:id/edit" element={<DeckEditPage />} />
              <Route path="/cards" element={<CardListPage />}>
                <Route path=":cardId" element={<CardDetailPage />} />
              </Route>
              <Route path="/battle" element={<BattleTopPage />} />
              <Route path="/battle/deck-select" element={<DeckSelectPage />} />
              <Route path="/battle/npc-faction" element={<NpcFactionSelectPage />} />
              <Route path="/scenarios" element={<ScenarioListPage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/shop/:productId" element={<ShopDetailPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/rules" element={<RulebookPage />} />
            </Route>

            {/* Fullscreen routes (no tab bar) */}
            <Route path="/matchmaking" element={<MatchmakingPage />} />
            <Route path="/battle/:gameId" element={<BattleFieldPage />} />
            <Route path="/battle/result" element={<BattleResultPage />} />
            <Route path="/spectate" element={<SpectateListPage />} />
            <Route path="/spectate/:gameId" element={<SpectatingPage />} />
            <Route path="/story/:scenarioId" element={<StoryPage />} />
          </>
        ) : null}

        {/* Dev tools */}
        <Route path="/dev" element={<DevPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <GameScreenContainer>
        <AppContent />
        <ErrorDialog />
      </GameScreenContainer>
    </BrowserRouter>
  )
}
