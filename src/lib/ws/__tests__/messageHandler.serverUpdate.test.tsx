import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, renderHook, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ServerUpdateDialog } from '@/components/ServerUpdateDialog'
import { useWSConnection } from '@/hooks/useWSConnection'
import { wsClient } from '@/lib/ws'
import { connectMockWSClient } from '@/test/mocks/wsTestHelpers'
import { useAuthStore } from '@/stores/authStore'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('framer-motion', async () => {
  const { createFramerMotionMock } = await import('@/test/mocks/framerMotion')
  return createFramerMotionMock()
})

vi.mock('@/lib/audio/audioManager', () => ({ playSE: vi.fn() }))

function renderDialogWithRouter() {
  return render(
    <MemoryRouter initialEntries={['/battle/mock-game-1']}>
      <ServerUpdateDialog />
      <Routes>
        <Route path="/home" element={<div>ホーム画面のスタブ</div>} />
        <Route path="*" element={<div>バトル画面のスタブ</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('サーバー更新による切断の開始通知の画面表示への波及', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
    useBattleStore.getState().reset()
    useAuthStore.setState({ uid: 'u1', idToken: 'valid-token', displayName: null, isLoading: false })
    vi.clearAllMocks()
  })

  afterEach(() => {
    wsClient.disconnect()
  })

  it('サーバー更新による切断が通知されると、それを伝える通知が表示される', async () => {
    renderDialogWithRouter()
    renderHook(() => useWSConnection())
    const { sendToClient } = await connectMockWSClient(wsClient)
    expect(screen.queryByText('serverUpdate')).toBeNull()

    await act(async () => {
      sendToClient({ type: 'server_update' })
    })

    expect(screen.getByText('serverUpdate')).toBeInTheDocument()
    expect(screen.getByText('serverUpdateDetail')).toBeInTheDocument()
  })

  it('サーバー更新による切断が通知されると、接続は閉じられる', async () => {
    renderDialogWithRouter()
    renderHook(() => useWSConnection())
    const { sendToClient } = await connectMockWSClient(wsClient)

    await act(async () => {
      sendToClient({ type: 'server_update' })
    })

    expect(wsClient.isConnected()).toBe(false)
  })

  it('通知が表示されているとき、ホームへ戻るを選ぶと通知が消えてホーム画面に遷移する', async () => {
    const user = userEvent.setup()
    renderDialogWithRouter()
    renderHook(() => useWSConnection())
    const { sendToClient } = await connectMockWSClient(wsClient)

    await act(async () => {
      sendToClient({ type: 'server_update' })
    })
    expect(screen.getByText('serverUpdate')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'serverUpdateReturnHome' }))

    expect(screen.queryByText('serverUpdate')).not.toBeInTheDocument()
    expect(screen.getByText('ホーム画面のスタブ')).toBeInTheDocument()
  })
})
