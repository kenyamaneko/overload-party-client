import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useNpcBattleStart } from '../useNpcBattleStart'
import { useBattleStore } from '@/stores/battleStore'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import { wsClient } from '@/lib/ws'
import { connectMockWSClient } from '@/test/mocks/wsTestHelpers'
import type { WSEnvelope } from '@/types/ws'

const NPC_ERROR_MESSAGE: WSEnvelope = {
  type: 'error',
  data: { error_code: 'internal_error', message: 'boom', retryable: false },
}

function renderNpcBattleStart() {
  return renderHook(() => useNpcBattleStart(), { wrapper: MemoryRouter })
}

describe('NPC対戦開始', () => {
  beforeEach(() => {
    useBattleStore.setState({ selectedDeckId: 42, selectedNpcModel: 'model-a' })
    useGameStore.setState({ currentGameId: null, isPreparingBattle: false })
    useConnectionStore.setState({ status: 'disconnected', reconnectAttempt: 0, lastError: null })
    useErrorDialogStore.setState({ isOpen: false, titleKey: '', messageKey: '' })
  })

  afterEach(() => {
    wsClient.disconnect()
  })

  it('デッキが未選択のとき、対戦開始を試みても対戦は開始されない', () => {
    useBattleStore.setState({ selectedDeckId: null, selectedNpcModel: 'model-a' })
    const { result } = renderNpcBattleStart()

    act(() => result.current.start())

    expect(result.current.isStarting).toBe(false)
    expect(useGameStore.getState().isPreparingBattle).toBe(false)
  })

  it('NPC モデルが未選択のとき、対戦開始を試みても対戦は開始されない', () => {
    useBattleStore.setState({ selectedDeckId: 42, selectedNpcModel: null })
    const { result } = renderNpcBattleStart()

    act(() => result.current.start())

    expect(result.current.isStarting).toBe(false)
  })

  it('開始要求後にエラーメッセージを受信すると、ローディングが解除され対戦画面へ遷移しない', async () => {
    const { sendToClient } = await connectMockWSClient(wsClient)
    useConnectionStore.setState({ status: 'connected' })
    const { result } = renderNpcBattleStart()

    act(() => result.current.start())
    expect(result.current.isStarting).toBe(true)

    act(() => sendToClient(NPC_ERROR_MESSAGE))

    await waitFor(() => {
      expect(result.current.isStarting).toBe(false)
    })
    expect(useGameStore.getState().currentGameId).toBeNull()
  })

  it('開始中に接続に失敗すると、ローディングが解除されエラーダイアログが表示され対戦準備状態も解除される', () => {
    const { result } = renderNpcBattleStart()

    act(() => result.current.start())
    expect(result.current.isStarting).toBe(true)
    expect(useGameStore.getState().isPreparingBattle).toBe(true)

    act(() => useConnectionStore.getState().setError('connection lost'))

    expect(result.current.isStarting).toBe(false)
    expect(useGameStore.getState().isPreparingBattle).toBe(false)
    expect(useErrorDialogStore.getState().isOpen).toBe(true)
  })

  it('開始中にキャンセルすると、ローディングが解除され対戦準備状態も解除されるがエラーダイアログは表示されない', () => {
    const { result } = renderNpcBattleStart()

    act(() => result.current.start())
    expect(result.current.isStarting).toBe(true)

    act(() => result.current.cancel())

    expect(result.current.isStarting).toBe(false)
    expect(useGameStore.getState().isPreparingBattle).toBe(false)
    expect(useErrorDialogStore.getState().isOpen).toBe(false)
  })
})
