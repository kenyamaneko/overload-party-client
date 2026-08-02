import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, renderHook, screen, waitFor } from '@testing-library/react'
import { ws } from 'msw'
import { server } from '@/test/mocks/server'
import { useWSConnection } from '@/hooks/useWSConnection'
import { ErrorDialog } from '@/components/ErrorDialog'
import { useAuthStore } from '@/stores/authStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'

// 翻訳の文言変更でテストが壊れないよう、react-i18next はキーをそのまま返す
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, whileTap: _whileTap, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
    button: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, whileTap: _whileTap, ...rest } = props
      return <button {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>{children}</button>
    },
  },
}))

/** WebSocket 接続先以外は設定済みの本番ビルドを再現し、モジュールを読み直せる状態にする */
function stubProductionEnv(wsHost: string | undefined) {
  vi.stubEnv('DEV', false)
  vi.stubEnv('PROD', true)
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test')
  vi.stubEnv('VITE_ASSET_BASE_URL', 'https://assets.example.test')
  vi.stubEnv('VITE_WS_HOST', wsHost)
  vi.resetModules()
}

describe('WebSocket 接続先の設定', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('本番ビルドで接続先が未設定のとき、設定不足として読み込みに失敗する', async () => {
    stubProductionEnv(undefined)

    await expect(import('@/hooks/useWSConnection')).rejects.toThrow(
      'VITE_WS_HOST is not configured',
    )
  })

  it('本番ビルドで接続先が設定されているとき、その接続先へ接続する', async () => {
    stubProductionEnv('localhost:9500')

    const [
      { useWSConnection: useConnection },
      { useAuthStore: authStore },
      { useGameStore: gameStore },
      { useConnectionStore: connectionStore },
      { wsClient: client },
    ] = await Promise.all([
      import('@/hooks/useWSConnection'),
      import('@/stores/authStore'),
      import('@/stores/gameStore'),
      import('@/stores/connectionStore'),
      import('@/lib/ws'),
    ])
    server.use(ws.link('ws://localhost:9500/ws').addEventListener('connection', () => {}))
    authStore.setState({ uid: 'u1', idToken: 'valid-token', displayName: null, isLoading: false })
    gameStore.setState({ isInQueue: true })

    renderHook(() => useConnection())

    await waitFor(() => {
      expect(connectionStore.getState().status).toBe('connected')
    })
    client.disconnect()
  })
})

describe('WebSocket 接続時の認証トークン', () => {
  beforeEach(() => {
    useErrorDialogStore.getState().clearError()
    useConnectionStore.setState({ status: 'disconnected', reconnectAttempt: 0, lastError: null })
    useGameStore.setState({ isInQueue: false, isPreparingBattle: false, currentGameId: null })
  })

  afterEach(() => {
    wsClient.disconnect()
  })

  it('ログイン済みでもトークンが無いとき、接続を試みず接続失敗が表示される', async () => {
    useAuthStore.setState({ uid: 'u1', idToken: null, displayName: null, isLoading: false })
    useGameStore.setState({ isInQueue: true })
    render(<ErrorDialog />)

    renderHook(() => useWSConnection())

    expect(await screen.findByText('common:connectionFailedDetail')).toBeInTheDocument()
    expect(useConnectionStore.getState().status).toBe('error')
    expect(wsClient.isConnected()).toBe(false)
  })

  it('トークンを取得したうえで接続すると、接続済みになりエラーは表示されない', async () => {
    server.use(ws.link('ws://localhost:9001/ws').addEventListener('connection', () => {}))
    useAuthStore.setState({ uid: 'u1', idToken: 'valid-token', displayName: null, isLoading: false })
    useGameStore.setState({ isInQueue: true })
    render(<ErrorDialog />)

    renderHook(() => useWSConnection())

    await waitFor(() => {
      expect(useConnectionStore.getState().status).toBe('connected')
    })
    expect(screen.queryByText('common:connectionFailedDetail')).toBeNull()
  })
})
