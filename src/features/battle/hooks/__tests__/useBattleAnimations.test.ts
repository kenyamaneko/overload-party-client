import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGameStore } from '@/stores/gameStore'
import { mockStates } from '@/test/mocks/mockGameState'

// Mock cardStore
vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: unknown[] }) => unknown) =>
    selector({ allCards: [] }),
}))

// Mock audio
vi.mock('@/lib/audio/audioManager', () => ({
  playSE: vi.fn(),
}))

// eslint-disable-next-line @typescript-eslint/consistent-type-imports
const { playSE } = vi.mocked(
  await import('@/lib/audio/audioManager'),
)

// Mock factions
vi.mock('@/lib/factions', () => ({
  getFactionDisplay: () => ({
    gradient: '',
    border: 'rgba(100,100,100,0.4)',
    theme: { primary: '#999', secondary: '#bbb', bg: '#111', border: '#222', glow: '', surface: '#000', tint: '' },
  }),
}))

// Import after mocks
import { useBattleAnimations } from '../useBattleAnimations'

describe('useBattleAnimations', () => {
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

  it('starts with isAnimating=false', () => {
    const { result } = renderHook(() => useBattleAnimations())
    expect(result.current.isAnimating).toBe(false)
    expect(result.current.currentAction).toBeNull()
  })

  it('sets isAnimating=true when action is enqueued', async () => {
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

    // Wait for processNext to start
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(result.current.isAnimating).toBe(true)
    expect(result.current.currentAction).not.toBeNull()
  })

  it('processes action and clears isAnimating after delay', async () => {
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

    // Wait for processNext and the play_card delay (2000ms)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(result.current.isAnimating).toBe(false)
    expect(result.current.currentAction).toBeNull()
    expect(useGameStore.getState().actionQueue).toHaveLength(0)
  })

  it('processes multiple actions sequentially', async () => {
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

    // Start processing
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(result.current.isAnimating).toBe(true)

    // After first action's delay (play_card = 2000ms), action1 is dequeued
    // but action2 is still in the queue being processed by recursive processNext
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    // Should still be animating (processing second action)
    expect(result.current.isAnimating).toBe(true)
    // action1 dequeued, action2 still in queue (being processed)
    expect(useGameStore.getState().actionQueue).toHaveLength(1)

    // After second action's delay (scale_up = 2000ms)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(result.current.isAnimating).toBe(false)
    expect(useGameStore.getState().actionQueue).toHaveLength(0)
  })

  it('plays SE for play_card action', async () => {
    renderHook(() => useBattleAnimations())

    const action = {
      action_type: 'play_card',
      action_data: { cardInstanceId: 'h1' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(playSE).toHaveBeenCalledWith('card_play')
  })

  it('plays SE for attack action', async () => {
    renderHook(() => useBattleAnimations())

    const action = {
      action_type: 'attack',
      action_data: { attackerId: 'f0', targetId: 'opp-f0', damage: 10, destroyed: false },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(playSE).toHaveBeenCalledWith('attack')
  })

  it('does not play SE for end_phase action', async () => {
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

  it('applies pending state after all actions are processed', async () => {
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

    // Process action (end_phase = 2000ms)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    // Pending state should be applied
    expect(useGameStore.getState().gameState).toEqual(pendingState)
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })
})
