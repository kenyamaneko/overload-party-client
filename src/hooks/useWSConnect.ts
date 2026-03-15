import { useState, useCallback, useRef } from 'react'
import { wsClient } from '@/lib/ws'
import { useAuthStore } from '@/stores/authStore'
import { showErrorDialog } from '@/stores/errorDialogStore'
import i18n from '@/i18n'

/**
 * WS 接続を確立してからコールバックを実行する hook。
 * 接続中はローディング状態を返し、呼び出し側でダイアログ表示に使う。
 * タイムアウト（10秒）時はエラーダイアログを表示する。
 */
export function useWSConnect() {
  const [isConnecting, setIsConnecting] = useState(false)
  const abortRef = useRef(false)

  const connectAndRun = useCallback(async (action: () => void) => {
    abortRef.current = false
    setIsConnecting(true)

    try {
      if (!wsClient.isConnected()) {
        const host = import.meta.env.VITE_WS_HOST ?? 'localhost:9001'
        const token = useAuthStore.getState().idToken ?? ''
        await wsClient.connect(host, token)
      }

      if (!abortRef.current) {
        action()
      }
    } catch {
      if (!abortRef.current) {
        showErrorDialog(
          i18n.t('common:connectionFailed'),
          i18n.t('common:connectionFailedDetail'),
        )
      }
    } finally {
      setIsConnecting(false)
    }
  }, [])

  const cancelConnect = useCallback(() => {
    abortRef.current = true
    setIsConnecting(false)
  }, [])

  return { isConnecting, connectAndRun, cancelConnect }
}
