import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '@/stores/gameStore'
import { mockStates } from '@/test/mocks/mockGameState'

describe('ゲームストア', () => {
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

  it('初期状態は currentGameId / gameState / gameOver が null / isInQueue が false', () => {
    const state = useGameStore.getState()
    expect(state.currentGameId).toBeNull()
    expect(state.gameState).toBeNull()
    expect(state.gameOver).toBeNull()
    expect(state.isInQueue).toBe(false)
  })

  it('updateGameState で gameState を更新できる', () => {
    const mockState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().updateGameState(mockState)
    expect(useGameStore.getState().gameState).toEqual(mockState)
  })

  it('setCurrentGameId で currentGameId を設定できる', () => {
    useGameStore.getState().setCurrentGameId('test-game-123')
    expect(useGameStore.getState().currentGameId).toBe('test-game-123')
  })

  it('setInQueue でキュー状態を更新できる', () => {
    useGameStore.getState().setInQueue(true)
    expect(useGameStore.getState().isInQueue).toBe(true)
  })

  it('setGameOver でゲーム終了情報を設定できる', () => {
    const gameOver = { game_id: 'test', winning_player_num: 1, win_reason: 'budget_zero' }
    useGameStore.getState().setGameOver(gameOver)
    expect(useGameStore.getState().gameOver).toEqual(gameOver)
  })

  it('setActionRejected で lastRejection を設定し、clearRejection で null に戻す', () => {
    const rejection = { game_id: 'test', action_type: 'play_card', reason: 'Not enough budget' }
    useGameStore.getState().setActionRejected(rejection)
    expect(useGameStore.getState().lastRejection).toEqual(rejection)

    useGameStore.getState().clearRejection()
    expect(useGameStore.getState().lastRejection).toBeNull()
  })

  it('resetGame で全状態を初期値に戻す', () => {
    useGameStore.getState().setCurrentGameId('test')
    useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
    useGameStore.getState().setInQueue(true)

    useGameStore.getState().resetGame()

    const state = useGameStore.getState()
    expect(state.currentGameId).toBeNull()
    expect(state.gameState).toBeNull()
    expect(state.isInQueue).toBe(false)
  })

  it('初期状態は actionQueue が空 / pendingFinalState が null', () => {
    const state = useGameStore.getState()
    expect(state.actionQueue).toEqual([])
    expect(state.pendingFinalState).toBeNull()
  })

  it('enqueueAction でアクションを 1 件追加できる', () => {
    const action = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 1 }
    useGameStore.getState().enqueueAction(action)
    expect(useGameStore.getState().actionQueue).toHaveLength(1)
    expect(useGameStore.getState().actionQueue[0]).toEqual(action)
  })

  it('enqueueAction で複数アクションを追加順に保持する', () => {
    const action1 = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 1 }
    const action2 = { action_type: 'attack', action_data: { target: 'f0' }, state: mockStates.battlePhaseMyTurn(), sequence: 2 }
    useGameStore.getState().enqueueAction(action1)
    useGameStore.getState().enqueueAction(action2)
    expect(useGameStore.getState().actionQueue).toHaveLength(2)
    expect(useGameStore.getState().actionQueue[0]!.action_type).toBe('play_card')
    expect(useGameStore.getState().actionQueue[1]!.action_type).toBe('attack')
  })

  it('dequeueAction で先頭のアクションを取り除く', () => {
    const action1 = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 3 }
    const action2 = { action_type: 'attack', action_data: { target: 'f0' }, state: mockStates.battlePhaseMyTurn(), sequence: 4 }
    useGameStore.getState().enqueueAction(action1)
    useGameStore.getState().enqueueAction(action2)
    useGameStore.getState().dequeueAction()
    expect(useGameStore.getState().actionQueue).toHaveLength(1)
    expect(useGameStore.getState().actionQueue[0]!.action_type).toBe('attack')
  })

  it('空のキューに dequeueAction しても actionQueue は空のまま', () => {
    useGameStore.getState().dequeueAction()
    expect(useGameStore.getState().actionQueue).toEqual([])
  })

  it('setPendingFinalState で pendingFinalState を設定できる', () => {
    const pendingState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().setPendingFinalState(pendingState)
    expect(useGameStore.getState().pendingFinalState).toEqual(pendingState)
  })

  it('applyPendingState で pendingFinalState を gameState に反映し、pendingFinalState を null に戻す', () => {
    const pendingState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().setPendingFinalState(pendingState)
    useGameStore.getState().applyPendingState()
    expect(useGameStore.getState().gameState).toEqual(pendingState)
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })

  it('pendingFinalState が null のとき applyPendingState は gameState を変更しない', () => {
    const initialState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().updateGameState(initialState)
    useGameStore.getState().applyPendingState()
    expect(useGameStore.getState().gameState).toEqual(initialState)
  })

  it('resetGame で actionQueue と pendingFinalState を初期化する', () => {
    const action = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 5 }
    useGameStore.getState().enqueueAction(action)
    useGameStore.getState().setPendingFinalState(mockStates.mainPhaseMyTurn())
    useGameStore.getState().resetGame()
    expect(useGameStore.getState().actionQueue).toEqual([])
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })
})
