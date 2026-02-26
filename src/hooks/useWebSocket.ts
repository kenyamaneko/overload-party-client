import { useEffect } from 'react'
import { wsClient } from '@/lib/ws'
import type { WSEventMap } from '@/lib/ws'

/**
 * WebSocket イベントを React コンポーネントのライフサイクルに紐付けるフック。
 * コンポーネントのアンマウント時に自動でリスナーを解除する。
 */
export function useWSEvent<E extends keyof WSEventMap>(
  event: E,
  handler: WSEventMap[E],
) {
  useEffect(() => {
    wsClient.on(event, handler)
    return () => {
      wsClient.off(event, handler)
    }
  }, [event, handler])
}
