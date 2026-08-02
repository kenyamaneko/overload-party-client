import { useEffect, useRef } from 'react'
import { wsClient } from '@/lib/ws'
import { handleWSMessage } from '@/lib/ws/messageHandler'
import { useAuthStore } from '@/stores/authStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { useGameStore } from '@/stores/gameStore'
import { showErrorDialog } from '@/stores/errorDialogStore'

const DISCONNECT_GRACE_MS = 2000
const PING_INTERVAL_MS = 30000
const LOCAL_WS_HOST = 'localhost:9001'

function resolveWsHost(): string {
  const host = import.meta.env.VITE_WS_HOST
    ?? (import.meta.env.DEV ? LOCAL_WS_HOST : undefined)
  if (!host) {
    throw new Error('VITE_WS_HOST is not configured')
  }
  return host
}

const WS_HOST = resolveWsHost()

/**
 * WebSocket 接続を管理するフック。
 * App.tsx のルートレベルで呼ぶ。
 *
 * State-driven: needsWS (isInQueue || currentGameId) が true のときだけ接続する。
 * needsWS が false になったら猶予付きで切断する。
 */
export function useWSConnection() {
  const isAuthenticated = useAuthStore((s) => s.uid !== null)
  const isInQueue = useGameStore((s) => s.isInQueue)
  const isPreparingBattle = useGameStore((s) => s.isPreparingBattle)
  const currentGameId = useGameStore((s) => s.currentGameId)

  const needsWS = isInQueue || isPreparingBattle || currentGameId != null

  // イベントハンドラの登録/解除（認証中は常に登録しておく）
  useEffect(() => {
    if (!isAuthenticated) return

    const { setConnected, setDisconnected, setReconnecting, setError } =
      useConnectionStore.getState()

    const onConnected = () => setConnected()
    const onDisconnected = (reason: string) => setDisconnected(reason)
    const onReconnecting = (attempt: number) => setReconnecting(attempt)
    const onError = (err: string) => {
      setError(err)
      // プロトコルドリフト（JSON parse 失敗等）はリトライしても解決しないので
      // セッション中でも必ずユーザーに通知する。
      if (err.startsWith('protocol_error')) {
        showErrorDialog('common:protocolError', 'common:protocolErrorDetail')
        return
      }
      // バトル中はリトライが走るのでダイアログを出さない。
      // 全リトライ失敗時は reconnect_failed で通知される。
      const { isInQueue, currentGameId } = useGameStore.getState()
      const inSession = isInQueue || currentGameId != null
      if (!inSession) {
        showErrorDialog('common:connectionFailed', err)
      }
    }
    const onReconnectFailed = () => {
      setError('reconnect_failed')
      showErrorDialog('common:connectionFailed', 'common:connectionFailedDetail')
    }

    wsClient.on('connected', onConnected)
    wsClient.on('disconnected', onDisconnected)
    wsClient.on('message', handleWSMessage)
    wsClient.on('reconnecting', onReconnecting)
    wsClient.on('error', onError)
    wsClient.on('reconnect_failed', onReconnectFailed)

    return () => {
      wsClient.off('connected', onConnected)
      wsClient.off('disconnected', onDisconnected)
      wsClient.off('message', handleWSMessage)
      wsClient.off('reconnecting', onReconnecting)
      wsClient.off('error', onError)
      wsClient.off('reconnect_failed', onReconnectFailed)
    }
  }, [isAuthenticated])

  // WS 接続/切断（needsWS に連動）
  const graceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pingTimer = useRef<ReturnType<typeof setInterval>>(undefined)

  useEffect(() => {
    if (!isAuthenticated) return

    if (needsWS) {
      // 猶予タイマーが走っていればキャンセル
      if (graceTimer.current) {
        clearTimeout(graceTimer.current)
        graceTimer.current = undefined
      }

      // 既に接続済み or 接続中なら何もしない
      if (!wsClient.isConnected()) {
        const { setConnecting, setError } = useConnectionStore.getState()
        const token = useAuthStore.getState().idToken
        if (token === null) {
          // 空トークンで接続するとサーバー側が認証エラーとして扱い、原因が
          // 通信障害と区別できなくなるため、接続を試みずに失敗として通知する。
          console.error('[WS] id token is missing while authenticated')
          setError('missing_id_token')
          showErrorDialog('common:connectionFailed', 'common:connectionFailedDetail')
        } else {
          setConnecting()
          // 初回 connect() が reject した場合、wsClient 内部の reconnect ループが別途
          // error/reconnect_failed を emit するが、初回失敗時点で UI フィードバック
          // を即座に出すためここでも dialog + store に反映しておく。
          wsClient.connect(WS_HOST, token).catch((e) => {
            const message = e instanceof Error ? e.message : String(e)
            console.error('[WS] initial connect failed:', message)
            setError(message)
            showErrorDialog('common:connectionFailed', 'common:connectionFailedDetail')
          })
        }
      }

      // ping 開始
      if (!pingTimer.current) {
        pingTimer.current = setInterval(() => {
          if (wsClient.isConnected()) wsClient.sendPing()
        }, PING_INTERVAL_MS)
      }
    } else {
      // ping 停止
      if (pingTimer.current) {
        clearInterval(pingTimer.current)
        pingTimer.current = undefined
      }

      // 猶予付き切断
      if (wsClient.isConnected() && !graceTimer.current) {
        graceTimer.current = setTimeout(() => {
          graceTimer.current = undefined
          wsClient.disconnect()
        }, DISCONNECT_GRACE_MS)
      }
    }

    return () => {
      if (graceTimer.current) {
        clearTimeout(graceTimer.current)
        graceTimer.current = undefined
      }
      if (pingTimer.current) {
        clearInterval(pingTimer.current)
        pingTimer.current = undefined
      }
    }
  }, [isAuthenticated, needsWS])

  // ログアウト時に即切断
  useEffect(() => {
    if (!isAuthenticated && wsClient.isConnected()) {
      wsClient.disconnect()
    }
  }, [isAuthenticated])
}
