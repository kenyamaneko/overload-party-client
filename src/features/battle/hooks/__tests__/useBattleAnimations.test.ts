import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGameStore } from '@/stores/gameStore'
import { mockStates } from '@/test/mocks/mockGameState'

vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: unknown[] }) => unknown) =>
    selector({ allCards: [] }),
}))

vi.mock('@/lib/audio/audioManager', () => ({
  playSE: vi.fn(),
}))

 
const { playSE } = vi.mocked(
  await import('@/lib/audio/audioManager'),
)

vi.mock('@/lib/factions', () => ({
  getFactionDisplay: () => ({
    gradient: '',
    border: 'rgba(100,100,100,0.4)',
    theme: { primary: '#999', secondary: '#bbb', bg: '#111', border: '#222', glow: '', surface: '#000', tint: '' },
  }),
}))

import { useBattleAnimations } from '../useBattleAnimations'

describe('バトルアニメーションキューの管理', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    useGameStore.setState({
      currentGameId: null,
      gameState: mockStates.mainPhaseMyTurn(),
      gameOver: null,
      lastRejection: null,
      isInQueue: false,
      actionQueue: [],
      pendingFinalState: null,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('初期状態では isAnimating が false・currentAction が null になる', () => {
    const { result } = renderHook(() => useBattleAnimations())
    expect(result.current.isAnimating).toBe(false)
    expect(result.current.currentAction).toBeNull()
  })

  it('アクションをキューに積むと、isAnimating が true・currentAction が非 null になる', async () => {
    const { result } = renderHook(() => useBattleAnimations())

    const action = {
      action_type: 'play_card',
      action_data: { cardInstanceId: 'h1' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    // processNext の開始を待機
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(result.current.isAnimating).toBe(true)
    expect(result.current.currentAction).not.toBeNull()
  })

  it('アクションを処理し遅延後に isAnimating が false・currentAction が null になりキューが空になる', async () => {
    const { result } = renderHook(() => useBattleAnimations())

    const action = {
      action_type: 'play_card',
      action_data: { cardInstanceId: 'h1' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    // processNext と play_card の遅延（2000ms）を待機
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(result.current.isAnimating).toBe(false)
    expect(result.current.currentAction).toBeNull()
    expect(useGameStore.getState().actionQueue).toHaveLength(0)
  })

  it('複数アクションを順番に処理し、1 件目の遅延後もアニメーション中でキューに 1 件残り、2 件目の遅延後にアニメーションが終わりキューが空になる', async () => {
    const { result } = renderHook(() => useBattleAnimations())

    const action1 = {
      action_type: 'play_card',
      action_data: { cardInstanceId: 'h1' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }
    const action2 = {
      action_type: 'scale_up',
      action_data: { componentInstanceId: 'f0' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action1)
      useGameStore.getState().enqueueAction(action2)
    })

    // 処理開始
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(result.current.isAnimating).toBe(true)

    // 最初のアクションの遅延後（play_card = 2000ms）、action1 がデキューされる。
    // action2 は再帰的な processNext でまだ処理中のためキューに残る
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(result.current.isAnimating).toBe(true)
    expect(useGameStore.getState().actionQueue).toHaveLength(1)

    // 2番目のアクションの遅延後（scale_up = 2000ms）
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(result.current.isAnimating).toBe(false)
    expect(useGameStore.getState().actionQueue).toHaveLength(0)
  })

  it.each([
    { action_type: 'play_card', action_data: { cardInstanceId: 'h1' }, sound: 'card_play' },
    { action_type: 'attack', action_data: { attackerId: 'f0', targetId: 'opp-f0', damage: 10, destroyed: false }, sound: 'attack' },
  ])('$action_type アクションを処理すると SE $sound が再生される', async ({ action_type, action_data, sound }) => {
    renderHook(() => useBattleAnimations())

    const action = {
      action_type,
      action_data,
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(playSE).toHaveBeenCalledWith(sound)
  })

  it('end_phase アクションを処理しても SE は再生されない', async () => {
    renderHook(() => useBattleAnimations())

    const action = {
      action_type: 'end_phase',
      action_data: {},
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(playSE).not.toHaveBeenCalled()
  })

  it('全アクション処理後、pending state が gameState に適用され pendingFinalState が null になる', async () => {
    renderHook(() => useBattleAnimations())

    const pendingState = mockStates.battlePhaseMyTurn()

    const action = {
      action_type: 'end_phase',
      action_data: {},
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
      useGameStore.getState().setPendingFinalState(pendingState)
    })

    // アクション処理（end_phase = 2000ms）
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(useGameStore.getState().gameState).toEqual(pendingState)
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })
})
