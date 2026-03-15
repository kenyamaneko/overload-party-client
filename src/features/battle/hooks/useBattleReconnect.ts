import { useEffect, useRef } from 'react'
import { useConnectionStore } from '@/stores/connectionStore'
import { wsClient } from '@/lib/ws'

/**
 * バトル中の WS 接続と game_enter 送信を管理する hook。
 * - WS 接続完了を待ってから game_enter を送信する
 * - 再接続成功時に game_enter を再送してゲーム状態を復元する
 */
export function useBattleReconnect(currentGameId: string | null, selectedDeckId: number | null) {
  const connectionStatus = useConnectionStore((s) => s.status)
  const reconnectAttempt = useConnectionStore((s) => s.reconnectAttempt)

  // 現在の接続セッションで game_enter を送信済みかどうか。
  // 切断時にリセットし、再接続時に再送信する。
  const enteredInSession = useRef(false)

  useEffect(() => {
    if (connectionStatus !== 'connected') {
      enteredInSession.current = false
      return
    }

    if (!enteredInSession.current && currentGameId && selectedDeckId) {
      enteredInSession.current = true
      wsClient.sendGameEnter(currentGameId, selectedDeckId)
    }
  }, [connectionStatus, currentGameId, selectedDeckId])

  const isReconnecting = connectionStatus === 'reconnecting' || connectionStatus === 'disconnected'

  return { isReconnecting, reconnectAttempt }
}
