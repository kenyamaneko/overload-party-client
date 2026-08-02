import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { render, renderHook, screen, act } from '@testing-library/react'
import { ErrorDialog } from '@/components/ErrorDialog'
import { handleWSMessage } from '@/lib/ws/messageHandler'
import { wsClient } from '@/lib/ws'
import { useWSConnection } from '@/hooks/useWSConnection'
import { connectMockWSClient } from '@/test/mocks/wsTestHelpers'
import { useAuthStore } from '@/stores/authStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import { useGameStore } from '@/stores/gameStore'

// i18n・アニメーション・音声・ルーティングは外部境界としてモックするが、
// エラーダイアログ部品とその表示ストアは本物を使い、画面表示までを検証する。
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

vi.mock('@/lib/audio/audioManager', () => ({ playSE: vi.fn() }))
vi.mock('@/lib/navigator', () => ({ navigateApp: vi.fn(), setAppNavigator: vi.fn() }))

describe('WS エラーの画面表示への波及', () => {
  beforeEach(() => {
    useErrorDialogStore.getState().clearError()
    useGameStore.getState().resetGame()
    vi.clearAllMocks()
  })

  it('マッチングエラーを受信すると、エラーダイアログにサーバーのメッセージが表示される', () => {
    render(<ErrorDialog />)
    expect(screen.queryByText('matchmaking timed out')).toBeNull()

    act(() => {
      handleWSMessage({
        type: 'error',
        data: {
          error_code: 'matchmaking_error',
          message: 'matchmaking timed out',
          retryable: true,
        },
      })
    })

    expect(screen.getByText('matchmaking timed out')).toBeInTheDocument()
  })
})

describe('サーバーが送ってきた未知のメッセージ種別', () => {
  beforeEach(() => {
    useErrorDialogStore.getState().clearError()
    useGameStore.getState().resetGame()
    useAuthStore.setState({ uid: 'u1', idToken: 'valid-token', displayName: null, isLoading: false })
    vi.clearAllMocks()
  })

  afterEach(() => {
    wsClient.disconnect()
  })

  it('未知の種別を受信すると、通信エラーとしてユーザーに通知される', async () => {
    render(<ErrorDialog />)
    renderHook(() => useWSConnection())
    const { sendToClient } = await connectMockWSClient(wsClient)

    await act(async () => {
      sendToClient({ type: 'future_unknown_type', data: { foo: 'bar' } })
    })

    expect(screen.getByText('common:protocolErrorDetail')).toBeInTheDocument()
  })

  it('未知の種別を受信した後でも、既知の種別は引き続き処理される', async () => {
    render(<ErrorDialog />)
    renderHook(() => useWSConnection())
    const { sendToClient } = await connectMockWSClient(wsClient)

    await act(async () => {
      sendToClient({ type: 'future_unknown_type', data: { foo: 'bar' } })
    })
    await act(async () => {
      sendToClient({ type: 'npc_battle_created', data: { game_id: 'npc-game-001' } })
    })

    expect(useGameStore.getState().currentGameId).toBe('npc-game-001')
  })
})

describe('サーバーの停止通知', () => {
  beforeEach(() => {
    useErrorDialogStore.getState().clearError()
    useGameStore.getState().resetGame()
    useAuthStore.setState({ uid: 'u1', idToken: 'valid-token', displayName: null, isLoading: false })
    vi.clearAllMocks()
  })

  afterEach(() => {
    wsClient.disconnect()
  })

  it('サーバーの停止通知を受信しても、通信エラーは表示されない', async () => {
    render(<ErrorDialog />)
    renderHook(() => useWSConnection())
    const { sendToClient } = await connectMockWSClient(wsClient)

    await act(async () => {
      sendToClient({ type: 'server_shutdown' })
    })

    expect(screen.queryByText('common:protocolErrorDetail')).toBeNull()
  })

  it('サーバーの停止通知を受信した後でも、既知の種別は引き続き処理される', async () => {
    render(<ErrorDialog />)
    renderHook(() => useWSConnection())
    const { sendToClient } = await connectMockWSClient(wsClient)

    await act(async () => {
      sendToClient({ type: 'server_shutdown' })
    })
    await act(async () => {
      sendToClient({ type: 'npc_battle_created', data: { game_id: 'npc-game-001' } })
    })

    expect(useGameStore.getState().currentGameId).toBe('npc-game-001')
  })
})
