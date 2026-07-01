import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { ErrorDialog } from '@/components/ErrorDialog'
import { handleWSMessage } from '@/lib/ws/messageHandler'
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

describe('WS error の画面表示への波及', () => {
  beforeEach(() => {
    useErrorDialogStore.getState().clearError()
    useGameStore.getState().resetGame()
    vi.clearAllMocks()
  })

  it('matchmaking_error を受信するとエラーダイアログにサーバメッセージが表示される', () => {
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
