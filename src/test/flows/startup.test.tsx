import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import App from '@/App'

vi.mock('@/hooks/useGameSize', () => ({
  useGameSize: () => ({ width: 360, height: 780, ref: () => {} }),
}))

vi.mock('@/lib/audio/audioManager', () => ({
  playBGM: vi.fn(),
  stopBGM: vi.fn(),
  playSE: vi.fn(),
  preloadSE: vi.fn(),
  setBGMVolume: vi.fn(),
  setMuted: vi.fn(),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: ({ i18nKey }: { i18nKey: string }) => <>{i18nKey}</>,
}))

vi.mock('framer-motion', async () => {
  const { createFramerMotionMock } = await import('@/test/mocks/framerMotion')
  return createFramerMotionMock()
})

const HEALTH_PATH = '*/health'
const VERSION_PATH = '*/api/v1/version'
const MANIFEST_PATH = '*/manifest.json'

const okHealth = { status: 'ok' as const }
const okVersion = { minimumVersion: '1.0.0', latestVersion: '1.0.0', forceUpdate: false, storeUrl: '' }

// スプラッシュは最短表示時間として 1.5 秒待つため、その完了を待てる待機時間を取る。
const SPLASH_WAIT = { timeout: 4000 }
const CASE_TIMEOUT_MS = 20000

function serveUnreachableServer() {
  server.use(
    http.get(HEALTH_PATH, () => HttpResponse.error()),
    http.get(VERSION_PATH, () => HttpResponse.error()),
  )
}

function serveHealthyServer() {
  server.use(
    http.get(HEALTH_PATH, () => HttpResponse.json(okHealth)),
    http.get(VERSION_PATH, () => HttpResponse.json(okVersion)),
    http.get(MANIFEST_PATH, () => HttpResponse.json({ version: '1', assets: {} })),
  )
}

function serveMaintenance() {
  server.use(
    http.get(HEALTH_PATH, () => HttpResponse.json({ status: 'maintenance', message: 'メンテナンス中です' })),
    http.get(VERSION_PATH, () => HttpResponse.json(okVersion)),
  )
}

function serveForceUpdate() {
  server.use(
    http.get(HEALTH_PATH, () => HttpResponse.json(okHealth)),
    http.get(VERSION_PATH, () => HttpResponse.json({ ...okVersion, forceUpdate: true, storeUrl: 'https://store.example.com/app' })),
  )
}

describe('起動時のサーバ接続チェック', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ uid: null, idToken: null, displayName: null, isLoading: false })
    useAppStore.setState({ screen: 'splash', hasCompletedOnboarding: false })
  })

  it('サーバに到達できないとき、接続エラーの案内と再試行ボタンが表示される', async () => {
    serveUnreachableServer()

    render(<App />)

    expect(await screen.findByText('connectionFailedDetail', undefined, SPLASH_WAIT)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'retry' })).toBeInTheDocument()
  }, CASE_TIMEOUT_MS)

  it('接続エラーの後にサーバが復旧してから再試行すると、タイトル画面に進み接続エラーの案内は消える', async () => {
    const user = userEvent.setup()
    serveUnreachableServer()

    render(<App />)
    await screen.findByText('connectionFailedDetail', undefined, SPLASH_WAIT)

    serveHealthyServer()
    await user.click(screen.getByRole('button', { name: 'retry' }))

    expect(await screen.findByText('tapToStart', undefined, SPLASH_WAIT)).toBeInTheDocument()
    expect(screen.queryByText('connectionFailedDetail')).not.toBeInTheDocument()
  }, CASE_TIMEOUT_MS)

  describe('メンテナンス画面で再試行したとき', () => {
    async function showMaintenanceScreen() {
      serveMaintenance()
      render(<App />)
      await screen.findByText('maintenance.title', undefined, SPLASH_WAIT)
    }

    async function clickRetry(user: UserEvent) {
      await user.click(screen.getByRole('button', { name: 'common:retry' }))
    }

    it('メンテナンスが明けていると、タイトル画面に進む', async () => {
      const user = userEvent.setup()
      await showMaintenanceScreen()

      serveHealthyServer()
      await clickRetry(user)

      expect(await screen.findByText('tapToStart', undefined, SPLASH_WAIT)).toBeInTheDocument()
    }, CASE_TIMEOUT_MS)

    it('サーバに到達できなくなっていると、接続エラーの案内が出る', async () => {
      const user = userEvent.setup()
      await showMaintenanceScreen()

      serveUnreachableServer()
      await clickRetry(user)

      expect(await screen.findByText('connectionFailedDetail', undefined, SPLASH_WAIT)).toBeInTheDocument()
    }, CASE_TIMEOUT_MS)

    it('メンテナンスが明けて強制更新が必要になっていると、強制更新画面になる', async () => {
      const user = userEvent.setup()
      await showMaintenanceScreen()

      serveForceUpdate()
      await clickRetry(user)

      expect(await screen.findByText('forceUpdate.title', undefined, SPLASH_WAIT)).toBeInTheDocument()
    }, CASE_TIMEOUT_MS)
  })
})
