import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

// framer-motion の motion.* は多数のタグが各画面で使われるため、Proxy でアニメーション用
// props を除いた素の DOM 要素に委譲する。AnimatePresence は即座に子要素を描画し、
// mode="wait" の exit 待ちに依存しない画面切り替えの検証を可能にする。
vi.mock('framer-motion', () => {
  const ANIMATION_PROPS = ['initial', 'animate', 'exit', 'transition', 'whileTap', 'whileHover']
  const componentCache = new Map<string, React.ComponentType<Record<string, unknown>>>()
  const motionProxy = new Proxy(
    {},
    {
      get: (_target, tag: string) => {
        const cached = componentCache.get(tag)
        if (cached) return cached
        // JSX は小文字タグ名をホスト要素の文字列リテラルとして扱うため、
        // 動的なタグ名を渡すには大文字始まりのローカル変数に束縛する必要がある。
        const Tag = tag as unknown as React.ElementType
        const component = ({ children, ...props }: Record<string, unknown>) => {
          const rest = { ...props }
          for (const key of ANIMATION_PROPS) delete rest[key]
          return <Tag {...rest}>{children as React.ReactNode}</Tag>
        }
        componentCache.set(tag, component)
        return component
      },
    },
  )
  return {
    motion: motionProxy,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  }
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
})
