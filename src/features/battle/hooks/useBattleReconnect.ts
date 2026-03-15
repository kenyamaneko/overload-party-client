import { useEffect, useRef } from 'react'
import { useConnectionStore, type ConnectionStatus } from '@/stores/connectionStore'
import { wsClient } from '@/lib/ws'

/**
 * バトル中の再接続を管理する hook。
 * - 再接続成功時に game_enter を再送してゲーム状態を復元する
 * - 再接続中かどうかの状態を返す
 */
export function useBattleReconnect(currentGameId: string | null, selectedDeckId: number | null) {
  const connectionStatus = useConnectionStore((s) => s.status)
  const reconnectAttempt = useConnectionStore((s) => s.reconnectAttempt)
  const prevStatus = useRef<ConnectionStatus>(connectionStatus)
  const hasEnteredGame = useRef(false)

  // 初回 game_enter 送信を追跡
  useEffect(() => {
    if (currentGameId && selectedDeckId && !hasEnteredGame.current) {
      hasEnteredGame.current = true
      wsClient.sendGameEnter(currentGameId, selectedDeckId)
    }
  }, [currentGameId, selectedDeckId])

  // 再接続成功時に game_enter を再送
  useEffect(() => {
    const wasDisconnected = prevStatus.current === 'reconnecting' || prevStatus.current === 'disconnected'
    if (
      wasDisconnected &&
      connectionStatus === 'connected' &&
      hasEnteredGame.current &&
      currentGameId && selectedDeckId
    ) {
      wsClient.sendGameEnter(currentGameId, selectedDeckId)
    }
    prevStatus.current = connectionStatus
  }, [connectionStatus, currentGameId, selectedDeckId])

  const isReconnecting = connectionStatus === 'reconnecting' || connectionStatus === 'disconnected'

  return { isReconnecting, reconnectAttempt }
}
