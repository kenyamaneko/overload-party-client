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

describe('WebSocket メッセージの処理', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
    useConnectionStore.setState({
      status: 'connected',
      reconnectAttempt: 0,
      lastError: null,
    })
    vi.clearAllMocks()
  })

  describe('マッチ成立', () => {
    it('対戦 ID が設定され、キュー待機が解除される', () => {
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

    it('マッチ成立の効果音が再生される', () => {
      const envelope: WSEnvelope = {
        type: 'match_found',
        data: { game_id: 'game-abc' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('match_found')
    })
  })

  describe('ゲーム状態の受信', () => {
    it('再生待ちアクションが無いとき、受信したゲーム状態がそのまま反映される', () => {
      const envelope: WSEnvelope = {
        type: 'game_state',
        data: mockGameState,
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().gameState).toEqual(mockGameState)
      expect(useGameStore.getState().pendingFinalState).toBeNull()
    })

    it('再生待ちアクションがあるとき、最新状態は保留され表示は据え置かれる', () => {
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

  describe('決着', () => {
    it('勝者と勝因が保持される', () => {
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

    it.each<[number, string, string]>([
      [1, '勝利', 'victory'],
      [2, '敗北', 'defeat'],
    ])('ゲーム状態があるとき、勝者がプレイヤー %i なら%sの効果音が鳴る', (winning_player_num, _outcome, expectedSE) => {
      useGameStore.getState().updateGameState(mockGameState)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num, win_reason: 'budget_zero' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith(expectedSE)
    })

    it('相手の切断状態が解除される', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 1, win_reason: 'disconnect' },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(false)
    })

    it('ゲーム状態が無いときは勝者を判定できず、敗北の効果音が鳴る', () => {
      expect(useGameStore.getState().gameState).toBeNull()

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 1, win_reason: 'budget_zero' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('defeat')
    })
  })

  describe('アクション却下', () => {
    it('却下内容が保持され、エラーダイアログが表示される', () => {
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

  describe('スタンプ使用', () => {
    beforeEach(() => {
      useStampStore.getState().clearStamp()
      // messageHandler が myPlayerNum を解決できるようゲーム状態を設定
      useGameStore.getState().updateGameState(mockGameState)
    })

    it.each<[number, string, number, boolean]>([
      [2, '相手', 3, true],
      [1, '自分', 5, false],
    ])('プレイヤー %i がスタンプを使うと、%sのスタンプとして反映される', (player_num, _owner, stamp_no, isOpponent) => {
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

    it('ゲーム状態が無いときは、スタンプを相手のものとして扱う', () => {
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

  describe('エラー通知', () => {
    it('リトライ不可のエラーは接続エラーとして記録され、エラーダイアログが表示される', () => {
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

    it('マッチングエラーを受信すると、キュー状態が解除され対戦画面へ遷移しマッチング失敗ダイアログが表示される', () => {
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
    it.each<[string, boolean, string, string | null]>([
      ['リトライ不可のエラーは接続エラーとして記録する', false, 'error', 'CONN_LOST: connection lost'],
      ['リトライ可能なエラーは接続エラーとして記録しない', true, 'connected', null],
    ])('%s', (_name, retryable, expectedStatus, expectedLastError) => {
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

  describe('マッチング開始', () => {
    it('キュー待機中になる', () => {
      expect(useGameStore.getState().isInQueue).toBe(false)

      const envelope: WSEnvelope = { type: 'matchmaking_started' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isInQueue).toBe(true)
    })
  })

  describe('マッチングキャンセル', () => {
    it('キュー待機が解除される', () => {
      useGameStore.getState().setInQueue(true)

      const envelope: WSEnvelope = { type: 'matchmaking_cancelled' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isInQueue).toBe(false)
    })
  })

  describe('ゲーム入室', () => {
    it('ストアは更新されない', () => {
      const envelope: WSEnvelope = {
        type: 'game_entered',
        data: { game_id: 'game-xyz' },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().currentGameId).toBeNull()
      expect(useGameStore.getState().gameState).toBeNull()
    })
  })

  describe('ゲーム状態の復元', () => {
    it('復元された状態がゲーム状態に反映される', () => {
      const envelope: WSEnvelope = {
        type: 'game_state_restore',
        data: mockGameState,
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().gameState).toEqual(mockGameState)
    })
  })

  describe('アクション実行の受信', () => {
    it('アクションが再生待ちに追加される', () => {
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

  describe('ターン操作可否の受信', () => {
    it.each<[boolean, number]>([
      [true, 0],
      [false, 2],
    ])('受信したフェーズ終了可否 %s・破棄要求 %i がそのまま反映される', (canEndPhase, discardRequired) => {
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

  describe('対戦相手の切断', () => {
    it('相手が切断中として表示される', () => {
      const envelope: WSEnvelope = { type: 'opponent_disconnected' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(true)
    })
  })

  describe('対戦相手の再接続', () => {
    it('相手の切断表示が解除される', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = { type: 'opponent_reconnected' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isOpponentDisconnected).toBe(false)
    })
  })

  describe('サーバー終了処理の開始通知', () => {
    it('サーバー終了中として記録される', () => {
      const envelope: WSEnvelope = { type: 'server_shutdown' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().isServerShuttingDown).toBe(true)
    })
  })

  describe('pong の受信', () => {
    it('状態は変化しない', () => {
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

  describe('NPC バトル開始', () => {
    it('通知されたゲーム ID が対戦 ID として反映される', () => {
      const envelope: WSEnvelope = {
        type: 'npc_battle_created',
        data: { game_id: 'npc-game-001' },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().currentGameId).toBe('npc-game-001')
    })

    it('通常のマッチ成立と違い、NPC バトル開始では効果音を鳴らさない', () => {
      const envelope: WSEnvelope = {
        type: 'npc_battle_created',
        data: { game_id: 'npc-game-002' },
      }

      handleWSMessage(envelope)

      expect(playSE).not.toHaveBeenCalled()
    })
  })

  describe('未知のメッセージタイプ', () => {
    it('未知のメッセージタイプは状態を変えず無視される', () => {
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
