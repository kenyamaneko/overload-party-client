import type { WSEnvelope } from '@/types/ws'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { useStampStore } from '@/stores/stampStore'
import { showErrorDialog } from '@/stores/errorDialogStore'
import { playSE } from '@/lib/audio/audioManager'
import { navigateApp } from '@/lib/navigator'
import { wsClient } from '@/lib/ws'
import { getBattleOutcome } from '@/lib/battle/battleOutcome'
import { assertNever } from '@/lib/assertNever'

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
      const myPlayerNum = useGameStore.getState().gameState?.myView.playerNum
      if (myPlayerNum === undefined) {
        // 自分のプレイヤー番号が分からないまま勝敗を決めると常に敗北になるため、
        // 判定できないときは決着の演出を行わない。
        console.error('[WS] game_over received without game state')
      } else {
        const outcome = getBattleOutcome(envelope.data.winning_player_num, myPlayerNum)
        // 引き分け専用の効果音が無いため、勝利以外は敗北の音を鳴らす
        playSE(outcome === 'victory' ? 'victory' : 'defeat')
      }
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

    case 'server_update':
      // 自動再接続を試みると reconnect_failed で接続エラーダイアログもこの通知に重ねて
      // 表示されるため、自動再接続を試みず切断する。
      wsClient.disconnect()
      useGameStore.getState().setServerUpdating(true)
      break

    case 'pong':
      break

    default:
      // 未知の種別はサーバーとの型不一致を意味する。client.ts の onmessage が
      // この例外を捕捉し protocol_error としてユーザーに通知する。
      assertNever(envelope, 'WS message type')
  }
}
