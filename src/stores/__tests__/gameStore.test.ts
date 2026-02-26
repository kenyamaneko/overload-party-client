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
    const gameOver = { game_id: 'test', winner_num: 1, win_reason: 'budget_zero' }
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
})
