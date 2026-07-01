import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { WSEnvelope, UnknownEnvelope } from '@/types/ws'
import type { ClientGameState } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { useStampStore } from '@/stores/stampStore'
import { handleWSMessage } from '@/lib/ws/messageHandler'

vi.mock('@/stores/errorDialogStore', () => ({
  showErrorDialog: vi.fn(),
}))

vi.mock('@/lib/audio/audioManager', () => ({
  playSE: vi.fn(),
}))

vi.mock('@/lib/navigator', () => ({
  navigateApp: vi.fn(),
  setAppNavigator: vi.fn(),
}))

 
const { showErrorDialog } = vi.mocked(
  await import('@/stores/errorDialogStore'),
)

 
const { playSE } = vi.mocked(
  await import('@/lib/audio/audioManager'),
)

 
const { navigateApp } = vi.mocked(
  await import('@/lib/navigator'),
)

const mockGameState: ClientGameState = {
  gameID: 'test-game-001',
  currentTurn: 1,
  currentPhase: 'main' as const,
  activePlayer: 1,
  isMyTurn: true,
  turnStartedAt: '2026-01-01T00:00:00Z',
  myView: {
    playerNum: 1,
    budget: 5000,
    insightPool: 0,
    timeBank: 480,
    field: {
      frontend: [null, null, null],
      backend: [null, null, null],
      support: [null, null, null],
    },
    hand: [],
    repoCount: 23,
    trashCount: 0,
    trash: [],
  },
  oppView: {
    playerNum: 2,
    budget: 5000,
    insightPool: 0,
    timeBank: 480,
    field: {
      frontend: [null, null, null],
      backend: [null, null, null],
      support: [null, null, null],
    },
    handCount: 5,
    repoCount: 23,
    trashCount: 0,
    trash: [],
  },
  player1Summary: { name: 'P1', level: 1 },
  player2Summary: { name: 'P2', level: 1 },
}

describe('handleWSMessage', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
    useConnectionStore.setState({
      status: 'connected',
      reconnectAttempt: 0,
      lastError: null,
    })
    vi.clearAllMocks()
  })

  describe('match_found', () => {
    it('should set currentGameId and clear queue flag', () => {
      useGameStore.getState().setInQueue(true)

      const envelope: WSEnvelope = {
        type: 'match_found',
        data: {
          game_id: 'game-abc',
                  },
      }

      handleWSMessage(envelope)

      const state = useGameStore.getState()
      expect(state.currentGameId).toBe('game-abc')
      expect(state.isInQueue).toBe(false)
    })

    it('should play match_found SE', () => {
      const envelope: WSEnvelope = {
        type: 'match_found',
        data: { game_id: 'game-abc' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('match_found')
    })
  })

  describe('game_state (actionQueue empty)', () => {
    it('should call updateGameState when actionQueue is empty', () => {
      const envelope: WSEnvelope = {
        type: 'game_state',
        data: mockGameState,
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().gameState).toEqual(mockGameState)
      expect(useGameStore.getState().pendingFinalState).toBeNull()
    })
  })

  describe('game_state (actionQueue non-empty)', () => {
    it('should set pendingFinalState when actionQueue has items', () => {
      useGameStore.getState().enqueueAction({
        action_type: 'play_card',
        action_data: { card_id: 'SH-0001' },
        state: mockGameState,
        sequence: 1,
      })

      const updatedState: ClientGameState = {
        ...mockGameState,
        currentTurn: 2,
      }

      const envelope: WSEnvelope = {
        type: 'game_state',
        data: updatedState,
      }

      handleWSMessage(envelope)

      const store = useGameStore.getState()
      expect(store.pendingFinalState).toEqual(updatedState)
      expect(store.gameState).toBeNull()
    })
  })

  describe('game_over', () => {
    it('should set gameOver with the message', () => {
      const envelope: WSEnvelope = {
        type: 'game_over',
        data: {
          game_id: 'game-abc',
          winning_player_num: 1,
          win_reason: 'budget_zero',
        },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().gameOver).toEqual({
        game_id: 'game-abc',
        winning_player_num: 1,
        win_reason: 'budget_zero',
      })
    })

    it('should play victory SE when player wins', () => {
      useGameStore.getState().updateGameState(mockGameState)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 1, win_reason: 'budget_zero' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('victory')
    })

    it('should play defeat SE when player loses', () => {
      useGameStore.getState().updateGameState(mockGameState)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 2, win_reason: 'budget_zero' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('defeat')
    })
  })

  describe('action_rejected', () => {
    it('should set lastRejection and show error dialog', () => {
      const envelope: WSEnvelope = {
        type: 'action_rejected',
        data: {
          game_id: 'game-abc',
          action_type: 'play_card',
          reason: 'Not enough budget',
        },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().lastRejection).toEqual({
        game_id: 'game-abc',
        action_type: 'play_card',
        reason: 'Not enough budget',
      })
      expect(showErrorDialog).toHaveBeenCalledWith('common:actionRejected', 'Not enough budget')
    })
  })

  describe('stamp_used', () => {
    beforeEach(() => {
      useStampStore.getState().clearStamp()
      // messageHandler が myPlayerNum を解決できるようゲーム状態を設定
      useGameStore.getState().updateGameState(mockGameState)
    })

    it('should show opponent stamp when player_num differs from my playerNum', () => {
      const envelope: WSEnvelope = {
        type: 'stamp_used',
        data: {
          game_id: 'game-abc',
          player_num: 2,
          stamp_no: 3,
        },
      }

      handleWSMessage(envelope)

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp).toEqual({
        stampNo: 3,
        isOpponent: true,
      })
    })

    it('should show my stamp when player_num matches my playerNum', () => {
      const envelope: WSEnvelope = {
        type: 'stamp_used',
        data: {
          game_id: 'game-abc',
          player_num: 1,
          stamp_no: 5,
        },
      }

      handleWSMessage(envelope)

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp).toEqual({
        stampNo: 5,
        isOpponent: false,
      })
    })

    it('should treat stamp as opponent when gameState is null', () => {
      useGameStore.getState().resetGame()

      const envelope: WSEnvelope = {
        type: 'stamp_used',
        data: {
          game_id: 'game-abc',
          player_num: 2,
          stamp_no: 1,
        },
      }

      handleWSMessage(envelope)

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp?.isOpponent).toBe(true)
    })
  })

  describe('error', () => {
    it('should set connection error and show error dialog', () => {
      const envelope: WSEnvelope = {
        type: 'error',
        data: {
          error_code: 'INVALID_ACTION',
          message: 'Action is not valid',
          retryable: false,
        },
      }

      handleWSMessage(envelope)

      const connState = useConnectionStore.getState()
      expect(connState.status).toBe('error')
      expect(connState.lastError).toBe('INVALID_ACTION: Action is not valid')
      expect(showErrorDialog).toHaveBeenCalledWith('common:error', 'Action is not valid')
    })

    it('should clear queue state, navigate to /battle, and show matchmaking dialog on matchmaking_error', () => {
      // プレイヤーがキュー待機中であることをシミュレート
      useGameStore.getState().setInQueue(true)
      useGameStore.getState().setPreparingBattle(true)

      const envelope: WSEnvelope = {
        type: 'error',
        data: {
          error_code: 'matchmaking_error',
          message: 'matchmaking timed out',
          retryable: true,
        },
      }

      handleWSMessage(envelope)

      const game = useGameStore.getState()
      expect(game.isInQueue).toBe(false)
      expect(game.isPreparingBattle).toBe(false)
      expect(navigateApp).toHaveBeenCalledWith('/battle')
      expect(showErrorDialog).toHaveBeenCalledWith(
        'common:matchmakingFailed',
        'matchmaking timed out',
      )
    })
  })

  describe('matchmaking_started', () => {
    it('should set isInQueue to true', () => {
      expect(useGameStore.getState().isInQueue).toBe(false)

      const envelope: WSEnvelope = { type: 'matchmaking_started' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isInQueue).toBe(true)
    })
  })

  describe('matchmaking_cancelled', () => {
    it('should set isInQueue to false', () => {
      useGameStore.getState().setInQueue(true)

      const envelope: WSEnvelope = { type: 'matchmaking_cancelled' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isInQueue).toBe(false)
    })
  })

  describe('game_entered', () => {
    it('should be a no-op (does not update stores)', () => {
      const envelope: WSEnvelope = {
        type: 'game_entered',
        data: { game_id: 'game-xyz' },
      }

      handleWSMessage(envelope)

      // game_entered is handled as a no-op: no store updates expected
      expect(useGameStore.getState().currentGameId).toBeNull()
      expect(useGameStore.getState().gameState).toBeNull()
    })
  })

  describe('game_state_restore', () => {
    it('should call updateGameState with the restored state', () => {
      const envelope: WSEnvelope = {
        type: 'game_state_restore',
        data: mockGameState,
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().gameState).toEqual(mockGameState)
    })
  })

  describe('action_performed', () => {
    it('should enqueue the action into actionQueue', () => {
      const actionMsg = {
        action_type: 'attack',
        action_data: { attackerId: 'inst-1', targetId: 'inst-2', damage: 0, destroyed: false },
        state: mockGameState,
        sequence: 1,
      }

      const envelope: WSEnvelope = {
        type: 'action_performed',
        data: actionMsg,
      }

      handleWSMessage(envelope)

      const queue = useGameStore.getState().actionQueue
      expect(queue).toHaveLength(1)
      expect(queue[0]).toEqual(actionMsg)
    })
  })

  describe('turn_controls', () => {
    it('should set turnControls in the store', () => {
      const envelope: WSEnvelope = {
        type: 'turn_controls',
        data: { canEndPhase: true, discardRequired: 0 },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().turnControls).toEqual({
        canEndPhase: true,
        discardRequired: 0,
      })
    })

    it('should update with discardRequired when set', () => {
      const envelope: WSEnvelope = {
        type: 'turn_controls',
        data: { canEndPhase: false, discardRequired: 2 },
      }

      handleWSMessage(envelope)

      const tc = useGameStore.getState().turnControls
      expect(tc?.canEndPhase).toBe(false)
      expect(tc?.discardRequired).toBe(2)
    })
  })

  describe('opponent_disconnected', () => {
    it('should set isOpponentDisconnected to true', () => {
      const envelope: WSEnvelope = { type: 'opponent_disconnected' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(true)
    })
  })

  describe('opponent_reconnected', () => {
    it('should set isOpponentDisconnected to false', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = { type: 'opponent_reconnected' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(false)
    })
  })

  describe('game_over', () => {
    it('should clear isOpponentDisconnected on game_over', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 1, win_reason: 'disconnect' },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(false)
    })
  })

  describe('pong', () => {
    it('should be a no-op', () => {
      const envelope: WSEnvelope = { type: 'pong' }

      handleWSMessage(envelope)

      const gameState = useGameStore.getState()
      expect(gameState.currentGameId).toBeNull()
      expect(gameState.gameState).toBeNull()
      expect(gameState.isInQueue).toBe(false)

      const connState = useConnectionStore.getState()
      expect(connState.status).toBe('connected')
      expect(connState.lastError).toBeNull()
    })
  })

  describe('npc_battle_created', () => {
    it('npc_battle_created でメッセージのゲーム ID がストアに反映される', () => {
      const envelope: WSEnvelope = {
        type: 'npc_battle_created',
        data: { game_id: 'npc-game-001' },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().currentGameId).toBe('npc-game-001')
    })

    it('NPC バトル開始時は SE を鳴らさない (match_found と異なる仕様)', () => {
      const envelope: WSEnvelope = {
        type: 'npc_battle_created',
        data: { game_id: 'npc-game-002' },
      }

      handleWSMessage(envelope)

      expect(playSE).not.toHaveBeenCalled()
    })
  })

  describe('error (非 matchmaking の retryable 分岐)', () => {
    // どちらの枝でもユーザ通知を握りつぶさない。
    it.each([
      {
        name: 'retryable:false は接続エラーを記録する',
        retryable: false,
        expectedStatus: 'error',
        expectedLastError: 'CONN_LOST: connection lost',
      },
      {
        name: 'retryable:true は接続エラーを記録しない',
        retryable: true,
        expectedStatus: 'connected',
        expectedLastError: null,
      },
    ])('$name', ({ retryable, expectedStatus, expectedLastError }) => {
      const envelope: WSEnvelope = {
        type: 'error',
        data: { error_code: 'CONN_LOST', message: 'connection lost', retryable },
      }

      handleWSMessage(envelope)

      const conn = useConnectionStore.getState()
      expect(conn.status).toBe(expectedStatus)
      expect(conn.lastError).toBe(expectedLastError)
      expect(showErrorDialog).toHaveBeenCalledWith('common:error', 'connection lost')
    })
  })

  describe('game_over (勝敗 SE は gameState の有無に依存)', () => {
    it('gameState が無いときは勝者を判定できず敗北 SE が鳴る', () => {
      expect(useGameStore.getState().gameState).toBeNull()

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 1, win_reason: 'budget_zero' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('defeat')
    })
  })

  describe('未知のメッセージタイプ (default)', () => {
    it('未知のメッセージタイプは状態を変えず無視される (前方互換)', () => {
      const envelope: UnknownEnvelope = {
        type: 'future_unknown_type',
        data: { foo: 'bar' },
      }

      handleWSMessage(envelope as WSEnvelope)

      const game = useGameStore.getState()
      expect(game.currentGameId).toBeNull()
      expect(game.gameState).toBeNull()
      expect(game.isInQueue).toBe(false)
      expect(game.isOpponentDisconnected).toBe(false)

      const conn = useConnectionStore.getState()
      expect(conn.status).toBe('connected')
      expect(conn.lastError).toBeNull()

      expect(showErrorDialog).not.toHaveBeenCalled()
      expect(playSE).not.toHaveBeenCalled()
    })
  })

})
