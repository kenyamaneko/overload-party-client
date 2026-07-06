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

describe('WebSocket メッセージのハンドリング', () => {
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
    it('match_found を受信すると currentGameId が設定されキュー待機フラグが解除される', () => {
      useGameStore.getState().setInQueue(true)

      const envelope: WSEnvelope = {
        type: 'match_found',
        data: { game_id: 'game-abc' },
      }

      handleWSMessage(envelope)

      const state = useGameStore.getState()
      expect(state.currentGameId).toBe('game-abc')
      expect(state.isInQueue).toBe(false)
    })

    it('match_found を受信すると match_found SE が再生される', () => {
      const envelope: WSEnvelope = {
        type: 'match_found',
        data: { game_id: 'game-abc' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('match_found')
    })
  })

  describe('game_state', () => {
    it('actionQueue が空のとき、game_state がストアへ反映され pendingFinalState は null になる', () => {
      const envelope: WSEnvelope = {
        type: 'game_state',
        data: mockGameState,
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().gameState).toEqual(mockGameState)
      expect(useGameStore.getState().pendingFinalState).toBeNull()
    })

    it('actionQueue に要素があるとき、pendingFinalState へ退避され gameState は null のままになる', () => {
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
    it('game_over を受信すると winning_player_num と win_reason を含む gameOver がストアに設定される', () => {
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

    it.each([
      { winning_player_num: 1, expectedSE: 'victory' },
      { winning_player_num: 2, expectedSE: 'defeat' },
    ])('gameState があり winning_player_num=$winning_player_num のとき $expectedSE SE が鳴る', ({ winning_player_num, expectedSE }) => {
      useGameStore.getState().updateGameState(mockGameState)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num, win_reason: 'budget_zero' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith(expectedSE)
    })

    it('game_over を受信すると isOpponentDisconnected が解除される', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 1, win_reason: 'disconnect' },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(false)
    })

    it('gameState が無いときは勝者を判定できず defeat SE が鳴る', () => {
      expect(useGameStore.getState().gameState).toBeNull()

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 1, win_reason: 'budget_zero' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('defeat')
    })
  })

  describe('action_rejected', () => {
    it('action_rejected を受信すると lastRejection が設定されエラーダイアログが表示される', () => {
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

    it.each([
      { player_num: 2, stamp_no: 3, isOpponent: true },
      { player_num: 1, stamp_no: 5, isOpponent: false },
    ])('player_num=$player_num のとき、activeStamp は stampNo=$stamp_no・isOpponent=$isOpponent になる', ({ player_num, stamp_no, isOpponent }) => {
      const envelope: WSEnvelope = {
        type: 'stamp_used',
        data: {
          game_id: 'game-abc',
          player_num,
          stamp_no,
        },
      }

      handleWSMessage(envelope)

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp).toEqual({
        stampNo: stamp_no,
        isOpponent,
      })
    })

    it('gameState が null のときはスタンプを相手のものとして扱う', () => {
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
    it('error_code=INVALID_ACTION・retryable=false を受信すると接続エラー状態になりエラーダイアログが表示される', () => {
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

    it('error_code=matchmaking_error を受信するとキュー状態が解除され /battle へ遷移しマッチング失敗ダイアログが表示される', () => {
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

    // どちらの枝でもユーザ通知を握りつぶさない。
    it.each([
      {
        name: 'retryable=false は接続エラーを記録する',
        retryable: false,
        expectedStatus: 'error',
        expectedLastError: 'CONN_LOST: connection lost',
      },
      {
        name: 'retryable=true は接続エラーを記録しない',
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

  describe('matchmaking_started', () => {
    it('matchmaking_started を受信すると isInQueue が true になる', () => {
      expect(useGameStore.getState().isInQueue).toBe(false)

      const envelope: WSEnvelope = { type: 'matchmaking_started' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isInQueue).toBe(true)
    })
  })

  describe('matchmaking_cancelled', () => {
    it('matchmaking_cancelled を受信すると isInQueue が false になる', () => {
      useGameStore.getState().setInQueue(true)

      const envelope: WSEnvelope = { type: 'matchmaking_cancelled' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isInQueue).toBe(false)
    })
  })

  describe('game_entered', () => {
    it('game_entered を受信してもストアは更新されない (no-op)', () => {
      const envelope: WSEnvelope = {
        type: 'game_entered',
        data: { game_id: 'game-xyz' },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().currentGameId).toBeNull()
      expect(useGameStore.getState().gameState).toBeNull()
    })
  })

  describe('game_state_restore', () => {
    it('game_state_restore を受信すると復元された状態が gameState に反映される', () => {
      const envelope: WSEnvelope = {
        type: 'game_state_restore',
        data: mockGameState,
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().gameState).toEqual(mockGameState)
    })
  })

  describe('action_performed', () => {
    it('action_performed を受信するとアクションが actionQueue に追加される', () => {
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
    it.each([
      { canEndPhase: true, discardRequired: 0 },
      { canEndPhase: false, discardRequired: 2 },
    ])('canEndPhase=$canEndPhase・discardRequired=$discardRequired を受信するとその値が turnControls に反映される', ({ canEndPhase, discardRequired }) => {
      const envelope: WSEnvelope = {
        type: 'turn_controls',
        data: { canEndPhase, discardRequired },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().turnControls).toEqual({
        canEndPhase,
        discardRequired,
      })
    })
  })

  describe('opponent_disconnected', () => {
    it('opponent_disconnected を受信すると isOpponentDisconnected が true になる', () => {
      const envelope: WSEnvelope = { type: 'opponent_disconnected' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(true)
    })
  })

  describe('opponent_reconnected', () => {
    it('opponent_reconnected を受信すると isOpponentDisconnected が false になる', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = { type: 'opponent_reconnected' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(false)
    })
  })

  describe('pong', () => {
    it('pong を受信しても状態は変化しない (no-op)', () => {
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
