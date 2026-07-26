import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ServerShutdownDialog } from '@/components/ServerShutdownDialog'
import { handleWSMessage } from '@/lib/ws/messageHandler'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'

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

function renderDialogWithRouter() {
  return render(
    <MemoryRouter initialEntries={['/battle/mock-game-1']}>
      <ServerShutdownDialog />
      <Routes>
        <Route path="/home" element={<div>ホーム画面のスタブ</div>} />
        <Route path="*" element={<div>バトル画面のスタブ</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('サーバー終了処理の開始通知の画面表示への波及', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
    useBattleStore.getState().reset()
    vi.clearAllMocks()
  })

  it('サーバーが終了処理を開始したとき、サーバー終了を伝える通知が表示される', () => {
    renderDialogWithRouter()
    expect(screen.queryByText('serverShutdown')).toBeNull()

    act(() => {
      handleWSMessage({ type: 'server_shutdown' })
    })

    expect(screen.getByText('serverShutdown')).toBeInTheDocument()
    expect(screen.getByText('serverShutdownDetail')).toBeInTheDocument()
  })

  it('通知が表示されているとき、ホームへ戻るを選ぶと通知が消えてホーム画面に遷移する', () => {
    renderDialogWithRouter()
    act(() => {
      handleWSMessage({ type: 'server_shutdown' })
    })
    expect(screen.getByText('serverShutdown')).toBeInTheDocument()

    fireEvent.click(screen.getByText('serverShutdownReturnHome'))

    expect(screen.queryByText('serverShutdown')).not.toBeInTheDocument()
    expect(screen.getByText('ホーム画面のスタブ')).toBeInTheDocument()
  })
})
