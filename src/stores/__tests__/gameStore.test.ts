import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '@/stores/gameStore'
import { mockStates } from '@/test/mocks/mockGameState'

describe('gameStore', () => {
  beforeEach(() => {
    useGameStore.setState({
      currentGameId: null,
      gameState: null,
      gameOver: null,
      lastRejection: null,
      isInQueue: false,
      actionQueue: [],
      pendingFinalState: null,
    })
  })

  it('should have correct initial state', () => {
    const state = useGameStore.getState()
    expect(state.currentGameId).toBeNull()
    expect(state.gameState).toBeNull()
    expect(state.gameOver).toBeNull()
    expect(state.isInQueue).toBe(false)
  })

  it('should update game state', () => {
    const mockState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().updateGameState(mockState)
    expect(useGameStore.getState().gameState).toEqual(mockState)
  })

  it('should set current game id', () => {
    useGameStore.getState().setCurrentGameId('test-game-123')
    expect(useGameStore.getState().currentGameId).toBe('test-game-123')
  })

  it('should set queue status', () => {
    useGameStore.getState().setInQueue(true)
    expect(useGameStore.getState().isInQueue).toBe(true)
  })

  it('should set game over', () => {
    const gameOver = { game_id: 'test', winning_player_num: 1, win_reason: 'budget_zero' }
    useGameStore.getState().setGameOver(gameOver)
    expect(useGameStore.getState().gameOver).toEqual(gameOver)
  })

  it('should set and clear action rejection', () => {
    const rejection = { game_id: 'test', action_type: 'play_card', reason: 'Not enough budget' }
    useGameStore.getState().setActionRejected(rejection)
    expect(useGameStore.getState().lastRejection).toEqual(rejection)

    useGameStore.getState().clearRejection()
    expect(useGameStore.getState().lastRejection).toBeNull()
  })

  it('should reset all state', () => {
    useGameStore.getState().setCurrentGameId('test')
    useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
    useGameStore.getState().setInQueue(true)

    useGameStore.getState().resetGame()

    const state = useGameStore.getState()
    expect(state.currentGameId).toBeNull()
    expect(state.gameState).toBeNull()
    expect(state.isInQueue).toBe(false)
  })

  it('should have empty actionQueue initially', () => {
    const state = useGameStore.getState()
    expect(state.actionQueue).toEqual([])
    expect(state.pendingFinalState).toBeNull()
  })

  it('should enqueue action', () => {
    const action = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 1 }
    useGameStore.getState().enqueueAction(action)
    expect(useGameStore.getState().actionQueue).toHaveLength(1)
    expect(useGameStore.getState().actionQueue[0]).toEqual(action)
  })

  it('should enqueue multiple actions in order', () => {
    const action1 = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 1 }
    const action2 = { action_type: 'attack', action_data: { target: 'f0' }, state: mockStates.battlePhaseMyTurn(), sequence: 2 }
    useGameStore.getState().enqueueAction(action1)
    useGameStore.getState().enqueueAction(action2)
    expect(useGameStore.getState().actionQueue).toHaveLength(2)
    expect(useGameStore.getState().actionQueue[0]!.action_type).toBe('play_card')
    expect(useGameStore.getState().actionQueue[1]!.action_type).toBe('attack')
  })

  it('should dequeue first action', () => {
    const action1 = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 3 }
    const action2 = { action_type: 'attack', action_data: { target: 'f0' }, state: mockStates.battlePhaseMyTurn(), sequence: 4 }
    useGameStore.getState().enqueueAction(action1)
    useGameStore.getState().enqueueAction(action2)
    useGameStore.getState().dequeueAction()
    expect(useGameStore.getState().actionQueue).toHaveLength(1)
    expect(useGameStore.getState().actionQueue[0]!.action_type).toBe('attack')
  })

  it('should handle dequeue on empty queue', () => {
    useGameStore.getState().dequeueAction()
    expect(useGameStore.getState().actionQueue).toEqual([])
  })

  it('should set pending final state', () => {
    const pendingState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().setPendingFinalState(pendingState)
    expect(useGameStore.getState().pendingFinalState).toEqual(pendingState)
  })

  it('should apply pending state to gameState', () => {
    const pendingState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().setPendingFinalState(pendingState)
    useGameStore.getState().applyPendingState()
    expect(useGameStore.getState().gameState).toEqual(pendingState)
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })

  it('should not apply when pendingFinalState is null', () => {
    const initialState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().updateGameState(initialState)
    useGameStore.getState().applyPendingState()
    expect(useGameStore.getState().gameState).toEqual(initialState)
  })

  it('should reset actionQueue and pendingFinalState on resetGame', () => {
    const action = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 5 }
    useGameStore.getState().enqueueAction(action)
    useGameStore.getState().setPendingFinalState(mockStates.mainPhaseMyTurn())
    useGameStore.getState().resetGame()
    expect(useGameStore.getState().actionQueue).toEqual([])
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })
})
