import type { WSEnvelope } from '@/types/ws'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { showToast } from '@/stores/toastStore'

/**
 * WebSocket メッセージを受信して適切な Zustand ストアを更新する。
 * Unity の GameManager.HandleMessage() に相当。
 */
export function handleWSMessage(envelope: WSEnvelope): void {
  switch (envelope.type) {
    case 'match_found': {
      const msg = envelope.data
      console.log(`[WS] Match found! GameID=${msg.game_id}`)
      useGameStore.getState().setCurrentGameId(msg.game_id)
      useGameStore.getState().setInQueue(false)
      break
    }

    case 'game_state': {
      const state = envelope.data
      const store = useGameStore.getState()
      if (store.actionQueue.length > 0) {
        console.log('[WS] Game state received (queued — animations pending).')
        store.setPendingFinalState(state)
      } else {
        console.log('[WS] Game state received.')
        store.updateGameState(state)
      }
      break
    }

    case 'game_over': {
      const msg = envelope.data
      console.log(`[WS] Game over. WinnerNum=${msg.winner_num} Reason=${msg.win_reason}`)
      useGameStore.getState().setGameOver(msg)
      break
    }

    case 'action_rejected': {
      const msg = envelope.data
      console.warn(`[WS] Action rejected: ${msg.action_type} - ${msg.reason}`)
      useGameStore.getState().setActionRejected(msg)
      showToast('error', `Action rejected: ${msg.reason}`)
      break
    }

    case 'stamp_used':
      // Phase 4 で実装
      break

    case 'error': {
      const err = envelope.data
      console.error(`[Server Error] ${err.error_code}: ${err.message}`)
      if (!err.retryable) {
        useConnectionStore.getState().setError(`${err.error_code}: ${err.message}`)
      }
      showToast('error', `Server error: ${err.message}`)
      break
    }

    case 'matchmaking_started':
      console.log('[WS] Matchmaking started.')
      useGameStore.getState().setInQueue(true)
      break

    case 'matchmaking_cancelled':
      console.log('[WS] Matchmaking cancelled.')
      useGameStore.getState().setInQueue(false)
      break

    case 'game_entered':
      console.log(`[WS] Entered game room: ${envelope.data.game_id}`)
      break

    case 'game_state_restore': {
      const state = envelope.data
      console.log('[WS] Game state restored.')
      useGameStore.getState().updateGameState(state)
      break
    }

    case 'action_performed': {
      const msg = envelope.data
      console.log(`[WS] Action performed: ${msg.action_type}`)
      useGameStore.getState().enqueueAction(msg)
      break
    }

    case 'turn_controls': {
      const tc = envelope.data
      console.log(`[WS] Turn controls: canEndPhase=${tc.can_end_phase} discardRequired=${tc.discard_required}`)
      useGameStore.getState().setTurnControls(tc)
      break
    }

    case 'pong':
      // No-op
      break
  }
}
