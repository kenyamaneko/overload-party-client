import type { WSEnvelope } from '@/types/ws'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { usePlayerStore } from '@/stores/playerStore'
import { useStampStore } from '@/stores/stampStore'
import { useSpectateStore } from '@/stores/spectateStore'
import { showErrorDialog } from '@/stores/errorDialogStore'
import { playSE } from '@/lib/audio/audioManager'
import { navigateApp } from '@/lib/navigator'

/**
 * WebSocket メッセージを受信して適切な Zustand ストアを更新する。
 * Unity の GameManager.HandleMessage() に相当。
 */
export function handleWSMessage(envelope: WSEnvelope): void {
  // 受信した WS メッセージを全て記録（dev のみ）
  if (import.meta.env.DEV) {
    if (envelope.type === 'pong') {
      // pong はノイズが多いためスキップ
    } else if (envelope.type === 'action_performed') {
      const msg = envelope.data
      console.log(`[WS] << ${envelope.type}: ${msg.action_type}`, msg.action_data)
    } else {
      console.log(`[WS] << ${envelope.type}`, 'data' in envelope ? envelope.data : '')
    }
  }

  switch (envelope.type) {
    case 'match_found': {
      const msg = envelope.data
      playSE('match_found')
      useGameStore.getState().setCurrentGameId(msg.game_id)
      useGameStore.getState().setInQueue(false)
      break
    }

    case 'game_state': {
      const state = envelope.data
      const store = useGameStore.getState()
      if (store.actionQueue.length > 0) {
        store.setPendingFinalState(state)
      } else {
        store.updateGameState(state)
      }
      break
    }

    case 'game_over': {
      const gs = useGameStore.getState().gameState
      const isWinner = gs && gs.myView.playerNum === envelope.data.winning_player_num
      playSE(isWinner ? 'victory' : 'defeat')
      useGameStore.getState().setOpponentDisconnected(false)
      useGameStore.getState().setGameOver(envelope.data)
      break
    }

    case 'action_rejected': {
      const msg = envelope.data
      useGameStore.getState().setActionRejected(msg)
      showErrorDialog('common:actionRejected', msg.reason)
      break
    }

    case 'stamp_used': {
      const stamp = envelope.data
      const myPlayerNum = useGameStore.getState().gameState?.myView.playerNum
      useStampStore.getState().showStamp({
        stampNo: stamp.stamp_no,
        playerId: String(stamp.player_num),
        isOpponent: stamp.player_num !== myPlayerNum,
      })
      break
    }

    case 'error': {
      const err = envelope.data
      // matchmaking_error は gateway 側のマッチング待機タイムアウト（既定 60s）で
      // 発火する。待機中の UI 状態を畳んでからマッチング固有のダイアログを出す。
      if (err.error_code === 'matchmaking_error') {
        const game = useGameStore.getState()
        game.setInQueue(false)
        game.setPreparingBattle(false)
        // 待機画面 (/matchmaking) に残したままダイアログを出すと、OK 後の遷移先が
        // 不定になる。キュー離脱と同時に明示的に /battle へ戻す。
        navigateApp('/battle')
        showErrorDialog('common:matchmakingFailed', err.message)
        break
      }
      if (!err.retryable) {
        useConnectionStore.getState().setError(`${err.error_code}: ${err.message}`)
      }
      showErrorDialog('common:error', err.message)
      break
    }

    case 'matchmaking_started':
      useGameStore.getState().setInQueue(true)
      break

    case 'matchmaking_cancelled':
      useGameStore.getState().setInQueue(false)
      break

    case 'game_entered':
      break

    case 'game_state_restore':
      useGameStore.getState().updateGameState(envelope.data)
      break

    case 'action_performed':
      useGameStore.getState().enqueueAction(envelope.data)
      break

    case 'turn_controls':
      useGameStore.getState().setTurnControls(envelope.data)
      break

    case 'npc_battle_created': {
      const msg = envelope.data
      useGameStore.getState().setCurrentGameId(msg.game_id)
      break
    }

    case 'opponent_disconnected':
      useGameStore.getState().setOpponentDisconnected(true)
      break

    case 'opponent_reconnected':
      useGameStore.getState().setOpponentDisconnected(false)
      break

    case 'pong':
      break

    case 'spectate_joined': {
      const msg = envelope.data
      useSpectateStore.getState().startSpectating(msg.game_id, msg.player1_id, msg.player2_id)
      useSpectateStore.getState().updateGameState(msg.state)
      break
    }

    case 'spectate_update':
      useSpectateStore.getState().updateGameState(envelope.data)
      break

    case 'spectate_ended': {
      const msg = envelope.data
      useSpectateStore.getState().setGameOver(msg.winning_player_num, msg.win_reason)
      break
    }

    case 'spectate_stamp_broadcast': {
      const msg = envelope.data
      useSpectateStore.getState().setActiveStamp({
        gameId: msg.game_id,
        spectatorId: msg.spectator_id,
        stampNo: msg.stamp_no,
      })
      // 既存のスタンプオーバーレイを再利用して表示（isOpponent=false → 下部表示）
      useStampStore.getState().showStamp({
        stampNo: msg.stamp_no,
        playerId: msg.spectator_id,
        isOpponent: false,
      })
      break
    }

    case 'spectate_error': {
      const err = envelope.data
      showErrorDialog('common:spectateError', err.message)
      break
    }

    case 'faction_selection_complete': {
      const msg = envelope.data
      usePlayerStore.getState().setSelectedFaction(msg.faction)
      showErrorDialog('common:factionSelectionComplete', `common:factionSelectionCompleteDetail`)
      navigateApp('/')
      break
    }

    case 'premium_update_complete': {
      const msg = envelope.data
      usePlayerStore.getState().setPremiumStatus(msg.is_premium, msg.premium_expires_at)
      showErrorDialog('common:premiumUpdateComplete', 'common:premiumUpdateCompleteDetail')
      break
    }
  }
}
