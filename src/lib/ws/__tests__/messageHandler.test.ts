import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { WSEnvelope } from '@/types/ws'
import type { ClientGameState } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { useStampStore } from '@/stores/stampStore'
import { useAuthStore } from '@/stores/authStore'
import { handleWSMessage } from '@/lib/ws/messageHandler'

vi.mock('@/stores/errorDialogStore', () => ({
  showErrorDialog: vi.fn(),
}))

vi.mock('@/lib/audio/audioManager', () => ({
  playSE: vi.fn(),
}))

// eslint-disable-next-line @typescript-eslint/consistent-type-imports
const { showErrorDialog } = vi.mocked(
  await import('@/stores/errorDialogStore'),
)

// eslint-disable-next-line @typescript-eslint/consistent-type-imports
const { playSE } = vi.mocked(
  await import('@/lib/audio/audioManager'),
)

const mockGameState: ClientGameState = {
  gameId: 'test-game-001',
  currentTurn: 1,
  currentPhase: 'main' as const,
  activePlayer: 1,
  isMyTurn: true,
  turnStartedAt: '2026-01-01T00:00:00Z',
  my: {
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
  opponent: {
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
          player1_id: 'p1',
          player2_id: 'p2',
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
        data: { game_id: 'game-abc', player1_id: 'p1', player2_id: 'p2' },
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
          winner_num: 1,
          win_reason: 'budget_zero',
        },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().gameOver).toEqual({
        game_id: 'game-abc',
        winner_num: 1,
        win_reason: 'budget_zero',
      })
    })

    it('should play victory SE when player wins', () => {
      useGameStore.getState().updateGameState(mockGameState)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winner_num: 1, win_reason: 'budget_zero' },
      }

      handleWSMessage(envelope)

      expect(playSE).toHaveBeenCalledWith('victory')
    })

    it('should play defeat SE when player loses', () => {
      useGameStore.getState().updateGameState(mockGameState)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winner_num: 2, win_reason: 'budget_zero' },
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
      useAuthStore.getState().clearUser()
    })

    it('should show opponent stamp when player_id differs from my uid', () => {
      useAuthStore.getState().setUser('my-uid', 'token', 'Me')

      const envelope: WSEnvelope = {
        type: 'stamp_used',
        data: {
          game_id: 'game-abc',
          player_id: 'opponent-uid',
          stamp_no: 3,
        },
      }

      handleWSMessage(envelope)

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp).toEqual({
        stampNo: 3,
        playerId: 'opponent-uid',
        isOpponent: true,
      })
    })

    it('should show my stamp when player_id matches my uid', () => {
      useAuthStore.getState().setUser('my-uid', 'token', 'Me')

      const envelope: WSEnvelope = {
        type: 'stamp_used',
        data: {
          game_id: 'game-abc',
          player_id: 'my-uid',
          stamp_no: 5,
        },
      }

      handleWSMessage(envelope)

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp).toEqual({
        stampNo: 5,
        playerId: 'my-uid',
        isOpponent: false,
      })
    })

    it('should treat stamp as opponent when uid is null', () => {
      const envelope: WSEnvelope = {
        type: 'stamp_used',
        data: {
          game_id: 'game-abc',
          player_id: 'someone',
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
        data: { can_end_phase: true, discard_required: 0 },
      }

      handleWSMessage(envelope)

      expect(useGameStore.getState().turnControls).toEqual({
        can_end_phase: true,
        discard_required: 0,
      })
    })

    it('should update with discard_required when set', () => {
      const envelope: WSEnvelope = {
        type: 'turn_controls',
        data: { can_end_phase: false, discard_required: 2 },
      }

      handleWSMessage(envelope)

      const tc = useGameStore.getState().turnControls
      expect(tc?.can_end_phase).toBe(false)
      expect(tc?.discard_required).toBe(2)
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

  describe('game_over clears opponentDisconnected', () => {
    it('should clear opponentDisconnected on game_over', () => {
      useGameStore.getState().setOpponentDisconnected(true)

      const envelope: WSEnvelope = {
        type: 'game_over',
        data: { game_id: 'game-abc', winner_num: 1, win_reason: 'disconnect' },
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
})
