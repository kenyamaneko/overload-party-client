import { useState, useCallback, useRef, useEffect } from 'react'
import { wsClient } from '@/lib/ws'
import { useAuthStore } from '@/stores/authStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { showErrorDialog } from '@/stores/errorDialogStore'
import i18n from '@/i18n'

/**
 * WS 接続を確立してからコールバックを実行する hook。
 *
 * needsWS が true のケース（PvP, 観戦）では useWSConnection が接続し、
 * この hook は connectionStore.status の watch で完了を待つ。
 * needsWS が false のケース（NPC 開始）では直接 wsClient.connect() を呼ぶ。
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
    if (wsClient.isConnected()) {
      action()
      return
    }

    pendingAction.current = action
    onFailure.current = failureRollback ?? null
    setIsConnecting(true)

    // useWSConnection が needsWS 経由で接続を開始しないケース（NPC 等）に対応するため、
    // 直接 connect を呼ぶ。既に接続中なら wsClient 内部で重複接続にならない。
    const host = import.meta.env.VITE_WS_HOST ?? 'localhost:9001'
    const token = useAuthStore.getState().idToken ?? ''
    wsClient.connect(host, token).catch(() => {})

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
