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

  it('初期状態は対戦 ID・ゲーム状態・決着情報が無く、キュー待機でない', () => {
    const state = useGameStore.getState()
    expect(state.currentGameId).toBeNull()
    expect(state.gameState).toBeNull()
    expect(state.gameOver).toBeNull()
    expect(state.isInQueue).toBe(false)
  })

  it('ゲーム状態を更新できる', () => {
    const mockState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().updateGameState(mockState)
    expect(useGameStore.getState().gameState).toEqual(mockState)
  })

  it('対戦 ID を設定できる', () => {
    useGameStore.getState().setCurrentGameId('test-game-123')
    expect(useGameStore.getState().currentGameId).toBe('test-game-123')
  })

  it('キュー待機状態を更新できる', () => {
    useGameStore.getState().setInQueue(true)
    expect(useGameStore.getState().isInQueue).toBe(true)
  })

  it('決着情報を設定できる', () => {
    const gameOver = { game_id: 'test', winning_player_num: 1, win_reason: 'budget_zero' }
    useGameStore.getState().setGameOver(gameOver)
    expect(useGameStore.getState().gameOver).toEqual(gameOver)
  })

  it('アクションの却下を記録し、クリアすると解除される', () => {
    const rejection = { game_id: 'test', action_type: 'play_card', reason: 'Not enough budget' }
    useGameStore.getState().setActionRejected(rejection)
    expect(useGameStore.getState().lastRejection).toEqual(rejection)

    useGameStore.getState().clearRejection()
    expect(useGameStore.getState().lastRejection).toBeNull()
  })

  it('リセットすると全状態が初期値に戻る', () => {
    useGameStore.getState().setCurrentGameId('test')
    useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
    useGameStore.getState().setInQueue(true)

    useGameStore.getState().resetGame()

    const state = useGameStore.getState()
    expect(state.currentGameId).toBeNull()
    expect(state.gameState).toBeNull()
    expect(state.isInQueue).toBe(false)
  })

  it('初期状態は再生待ちキューが空で、保留中の最終状態が無い', () => {
    const state = useGameStore.getState()
    expect(state.actionQueue).toEqual([])
    expect(state.pendingFinalState).toBeNull()
  })

  it('アクションを 1 件、再生待ちキューに追加できる', () => {
    const action = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 1 }
    useGameStore.getState().enqueueAction(action)
    expect(useGameStore.getState().actionQueue).toHaveLength(1)
    expect(useGameStore.getState().actionQueue[0]).toEqual(action)
  })

  it('複数のアクションを追加順に保持する', () => {
    const action1 = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 1 }
    const action2 = { action_type: 'attack', action_data: { target: 'f0' }, state: mockStates.battlePhaseMyTurn(), sequence: 2 }
    useGameStore.getState().enqueueAction(action1)
    useGameStore.getState().enqueueAction(action2)
    expect(useGameStore.getState().actionQueue).toHaveLength(2)
    expect(useGameStore.getState().actionQueue[0]!.action_type).toBe('play_card')
    expect(useGameStore.getState().actionQueue[1]!.action_type).toBe('attack')
  })

  it('先頭のアクションを取り出せる', () => {
    const action1 = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 3 }
    const action2 = { action_type: 'attack', action_data: { target: 'f0' }, state: mockStates.battlePhaseMyTurn(), sequence: 4 }
    useGameStore.getState().enqueueAction(action1)
    useGameStore.getState().enqueueAction(action2)
    useGameStore.getState().dequeueAction()
    expect(useGameStore.getState().actionQueue).toHaveLength(1)
    expect(useGameStore.getState().actionQueue[0]!.action_type).toBe('attack')
  })

  it('空のキューから取り出しても、キューは空のまま', () => {
    useGameStore.getState().dequeueAction()
    expect(useGameStore.getState().actionQueue).toEqual([])
  })

  it('保留中の最終状態を設定できる', () => {
    const pendingState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().setPendingFinalState(pendingState)
    expect(useGameStore.getState().pendingFinalState).toEqual(pendingState)
  })

  it('保留中の最終状態をゲーム状態に反映し、保留を解除する', () => {
    const pendingState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().setPendingFinalState(pendingState)
    useGameStore.getState().applyPendingState()
    expect(useGameStore.getState().gameState).toEqual(pendingState)
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })

  it('保留中の最終状態が無いとき、反映してもゲーム状態は変わらない', () => {
    const initialState = mockStates.mainPhaseMyTurn()
    useGameStore.getState().updateGameState(initialState)
    useGameStore.getState().applyPendingState()
    expect(useGameStore.getState().gameState).toEqual(initialState)
  })

  it('リセットすると再生待ちキューと保留中の最終状態が初期化される', () => {
    const action = { action_type: 'play_card', action_data: { card_id: 'SH-0001' }, state: mockStates.mainPhaseMyTurn(), sequence: 5 }
    useGameStore.getState().enqueueAction(action)
    useGameStore.getState().setPendingFinalState(mockStates.mainPhaseMyTurn())
    useGameStore.getState().resetGame()
    expect(useGameStore.getState().actionQueue).toEqual([])
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })

  it('全項目を設定した状態でリセットすると、ターン制御・終了情報・拒否情報・準備中・相手切断も初期値に戻る', () => {
    useGameStore.getState().setTurnControls({ canEndPhase: true, discardRequired: 2 })
    useGameStore.getState().setGameOver({ game_id: 'test', winning_player_num: 1, win_reason: 'budget_zero' })
    useGameStore.getState().setActionRejected({ game_id: 'test', action_type: 'play_card', reason: 'Not enough budget' })
    useGameStore.getState().setPreparingBattle(true)
    useGameStore.getState().setOpponentDisconnected(true)

    useGameStore.getState().resetGame()

    const state = useGameStore.getState()
    expect(state.turnControls).toBeNull()
    expect(state.gameOver).toBeNull()
    expect(state.lastRejection).toBeNull()
    expect(state.isPreparingBattle).toBe(false)
    expect(state.isOpponentDisconnected).toBe(false)
  })
})
