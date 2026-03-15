import { useEffect } from 'react'
import { wsClient } from '@/lib/ws'
import { handleWSMessage } from '@/lib/ws/messageHandler'
import { useAuthStore } from '@/stores/authStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { showErrorDialog } from '@/stores/errorDialogStore'

/**
 * WebSocket 接続を管理するフック。
 * App.tsx のルートレベルで呼ぶ。
 *
 * 認証トークンを使って WS 接続する。
 */
export function useWSConnection() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  useEffect(() => {
    if (!isAuthenticated) return

    const host = import.meta.env.VITE_WS_HOST ?? 'localhost:9001'

    // Access store functions directly to avoid dependency on callbacks
    const { setConnected, setDisconnected, setConnecting, setReconnecting, setError } =
      useConnectionStore.getState()

    const onConnected = () => setConnected()
    const onDisconnected = (reason: string) => setDisconnected(reason)
    const onReconnecting = (attempt: number, max: number) => setReconnecting(attempt, max)
    const onError = (err: string) => {
      setError(err)
      showErrorDialog('Connection Error', err)
    }

    // Register event handlers
    wsClient.on('connected', onConnected)
    wsClient.on('disconnected', onDisconnected)
    wsClient.on('message', handleWSMessage)
    wsClient.on('reconnecting', onReconnecting)
    wsClient.on('error', onError)

    // Connect with auth token
    setConnecting()
    const token = useAuthStore.getState().idToken ?? ''
    wsClient.connect(host, token)

    // Ping keepalive (every 30 seconds)
    const pingInterval = setInterval(() => {
      if (wsClient.isConnected()) {
        wsClient.sendPing()
      }
    }, 30000)

    return () => {
      clearInterval(pingInterval)
      wsClient.off('connected', onConnected)
      wsClient.off('disconnected', onDisconnected)
      wsClient.off('message', handleWSMessage)
      wsClient.off('reconnecting', onReconnecting)
      wsClient.off('error', onError)
      wsClient.disconnect()
    }
  }, [isAuthenticated])
}
