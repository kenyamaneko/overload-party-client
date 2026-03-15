import { useState, useCallback, useRef, useEffect } from 'react'
import { useConnectionStore } from '@/stores/connectionStore'
import { showErrorDialog } from '@/stores/errorDialogStore'
import i18n from '@/i18n'

/**
 * WS 接続を確立してからコールバックを実行する hook。
 *
 * 接続自体は useWSConnection が担う（needsWS が true になると自動接続）。
 * この hook はストアの状態変更 → 接続完了の watch → アクション実行、を行う。
 * タイムアウト（10秒）時はエラーダイアログを表示する。
 */
const CONNECT_TIMEOUT_MS = 10000

export function useWSConnect() {
  const [isConnecting, setIsConnecting] = useState(false)
  const pendingAction = useRef<(() => void) | null>(null)
  const onFailure = useRef<(() => void) | null>(null)
  const timeoutTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const connectionStatus = useConnectionStore((s) => s.status)

  // Watch connection status to resolve pending action
  useEffect(() => {
    if (!pendingAction.current) return

    if (connectionStatus === 'connected') {
      const action = pendingAction.current
      pendingAction.current = null
      onFailure.current = null
      clearTimeout(timeoutTimer.current)
      timeoutTimer.current = undefined
      setIsConnecting(false)
      action()
    } else if (connectionStatus === 'error') {
      handleFailure()
    }
  }, [connectionStatus]) // eslint-disable-line react-hooks/exhaustive-deps

  function handleFailure() {
    const rollback = onFailure.current
    pendingAction.current = null
    onFailure.current = null
    clearTimeout(timeoutTimer.current)
    timeoutTimer.current = undefined
    setIsConnecting(false)
    rollback?.()
    showErrorDialog(
      i18n.t('common:connectionFailed'),
      i18n.t('common:connectionFailedDetail'),
    )
  }

  const connectAndRun = useCallback((action: () => void, failureRollback?: () => void) => {
    // 既に接続済みなら即実行
    if (useConnectionStore.getState().status === 'connected') {
      action()
      return
    }

    pendingAction.current = action
    onFailure.current = failureRollback ?? null
    setIsConnecting(true)

    // タイムアウト
    timeoutTimer.current = setTimeout(() => {
      if (pendingAction.current) {
        handleFailure()
      }
    }, CONNECT_TIMEOUT_MS)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const cancelConnect = useCallback(() => {
    const rollback = onFailure.current
    pendingAction.current = null
    onFailure.current = null
    clearTimeout(timeoutTimer.current)
    timeoutTimer.current = undefined
    setIsConnecting(false)
    rollback?.()
  }, [])

  return { isConnecting, connectAndRun, cancelConnect }
}
