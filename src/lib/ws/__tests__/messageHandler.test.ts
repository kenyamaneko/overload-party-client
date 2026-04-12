import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { WSEnvelope } from '@/types/ws'
import type { ClientGameState } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { usePlayerStore } from '@/stores/playerStore'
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

// eslint-disable-next-line @typescript-eslint/consistent-type-imports
const { showErrorDialog } = vi.mocked(
  await import('@/stores/errorDialogStore'),
)

// eslint-disable-next-line @typescript-eslint/consistent-type-imports
const { playSE } = vi.mocked(
  await import('@/lib/audio/audioManager'),
)

// eslint-disable-next-line @typescript-eslint/consistent-type-imports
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
}

describe('handleWSMessage', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
    useConnectionStore.setState({
      status: 'connected',
      reconnectAttempt: 0,
      maxReconnectAttempts: 5,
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
        playerId: '2',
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
        playerId: '1',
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
    it('should set opponentDisconnected to true', () => {
      const envelope: WSEnvelope = { type: 'opponent_disconnected' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().opponentDisconnected).toBe(true)
    })
  })

  describe('opponent_reconnected', () => {
    it('should set opponentDisconnected to false', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = { type: 'opponent_reconnected' }

      handleWSMessage(envelope)

      expect(useGameStore.getState().opponentDisconnected).toBe(false)
    })
  })

  describe('game_over', () => {
    it('should clear opponentDisconnected on game_over', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winning_player_num: 1, win_reason: 'disconnect' },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().opponentDisconnected).toBe(false)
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

  describe('faction_selection_complete', () => {
    beforeEach(() => {
      usePlayerStore.setState({
        player: {
          player_id: 'p1',
          firebase_uid: 'f1',
          username: 'test',
          level: 1,
          exp: 0,
          is_premium: false,
          created_at: '',
          updated_at: '',
          level_exp_current: 0,
          level_exp_required: 100,
        },
        isFactionPending: true,
      })
    })

    it('should update selected faction and clear pending flag', () => {
      const envelope: WSEnvelope = {
        type: 'faction_selection_complete',
        data: { player_id: 'p1', faction: 'Tenki' },
      }

      handleWSMessage(envelope)

      const playerState = usePlayerStore.getState()
      expect(playerState.player?.selected_faction).toBe('Tenki')
      expect(playerState.isFactionPending).toBe(false)
    })

    it('should show notification dialog', () => {
      const envelope: WSEnvelope = {
        type: 'faction_selection_complete',
        data: { player_id: 'p1', faction: 'SHE' },
      }

      handleWSMessage(envelope)

      expect(showErrorDialog).toHaveBeenCalledWith(
        'common:factionSelectionComplete',
        'common:factionSelectionCompleteDetail',
      )
    })

    it('should navigate to home', () => {
      const envelope: WSEnvelope = {
        type: 'faction_selection_complete',
        data: { player_id: 'p1', faction: 'SHE' },
      }

      handleWSMessage(envelope)

      expect(navigateApp).toHaveBeenCalledWith('/')
    })
  })

  describe('premium_update_complete', () => {
    beforeEach(() => {
      usePlayerStore.setState({
        player: {
          player_id: 'p1',
          firebase_uid: 'f1',
          username: 'test',
          level: 1,
          exp: 0,
          is_premium: false,
          created_at: '',
          updated_at: '',
          level_exp_current: 0,
          level_exp_required: 100,
        },
      })
    })

    it('should update premium status in player store', () => {
      const envelope: WSEnvelope = {
        type: 'premium_update_complete',
        data: {
          player_id: 'p1',
          is_premium: true,
          premium_expires_at: '2027-01-01T00:00:00Z',
        },
      }

      handleWSMessage(envelope)

      const playerState = usePlayerStore.getState()
      expect(playerState.player?.is_premium).toBe(true)
      expect(playerState.player?.premium_expires_at).toBe('2027-01-01T00:00:00Z')
    })

    it('should show notification dialog', () => {
      const envelope: WSEnvelope = {
        type: 'premium_update_complete',
        data: { player_id: 'p1', is_premium: true },
      }

      handleWSMessage(envelope)

      expect(showErrorDialog).toHaveBeenCalledWith(
        'common:premiumUpdateComplete',
        'common:premiumUpdateCompleteDetail',
      )
    })

    it('should handle premium cancellation', () => {
      usePlayerStore.setState({
        player: {
          player_id: 'p1',
          firebase_uid: 'f1',
          username: 'test',
          level: 1,
          exp: 0,
          is_premium: true,
          premium_expires_at: '2027-01-01T00:00:00Z',
          created_at: '',
          updated_at: '',
          level_exp_current: 0,
          level_exp_required: 100,
        },
      })

      const envelope: WSEnvelope = {
        type: 'premium_update_complete',
        data: { player_id: 'p1', is_premium: false },
      }

      handleWSMessage(envelope)

      const playerState = usePlayerStore.getState()
      expect(playerState.player?.is_premium).toBe(false)
      expect(playerState.player?.premium_expires_at).toBeUndefined()
    })
  })
})
