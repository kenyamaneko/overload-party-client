import { useEffect, useRef } from 'react'
import { wsClient } from '@/lib/ws'
import { handleWSMessage } from '@/lib/ws/messageHandler'
import { useAuthStore } from '@/stores/authStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { useGameStore } from '@/stores/gameStore'
import { useSpectateStore } from '@/stores/spectateStore'
import { showErrorDialog } from '@/stores/errorDialogStore'
import i18n from '@/i18n'

const DISCONNECT_GRACE_MS = 2000
const PING_INTERVAL_MS = 30000

/**
 * WebSocket 接続を管理するフック。
 * App.tsx のルートレベルで呼ぶ。
 *
 * State-driven: needsWS (isInQueue || currentGameId || isSpectating) が true のときだけ接続する。
 * needsWS が false になったら猶予付きで切断する。
 */
export function useWSConnection() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const isInQueue = useGameStore((s) => s.isInQueue)
  const isPreparingBattle = useGameStore((s) => s.isPreparingBattle)
  const currentGameId = useGameStore((s) => s.currentGameId)
  const isSpectating = useSpectateStore((s) => s.isSpectating)

  const needsWS = isInQueue || isPreparingBattle || currentGameId != null || isSpectating

  // イベントハンドラの登録/解除（認証中は常に登録しておく）
  useEffect(() => {
    if (!isAuthenticated) return

    const { setConnected, setDisconnected, setReconnecting, setError } =
      useConnectionStore.getState()

    const onConnected = () => setConnected()
    const onDisconnected = (reason: string) => setDisconnected(reason)
    const onReconnecting = (attempt: number, max: number) => setReconnecting(attempt, max)
    const onError = (err: string) => {
      setError(err)
      // バトル/観戦中はリトライが走るのでダイアログを出さない。
      // 全リトライ失敗時は reconnect_failed で通知される。
      const { isInQueue, currentGameId } = useGameStore.getState()
      const { isSpectating } = useSpectateStore.getState()
      const inSession = isInQueue || currentGameId != null || isSpectating
      if (!inSession) {
        showErrorDialog('Connection Error', err)
      }
    }
    const onReconnectFailed = () => {
      setError('reconnect_failed')
      showErrorDialog(
        i18n.t('common:connectionFailed'),
        i18n.t('common:connectionFailedDetail'),
      )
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
        const { setConnecting } = useConnectionStore.getState()
        setConnecting()
        const host = import.meta.env.VITE_WS_HOST ?? 'localhost:9001'
        const token = useAuthStore.getState().idToken ?? ''
        // wsClient の reconnect ロジックがリトライするので、UI 通知はイベント側で行う
        wsClient.connect(host, token).catch((e) => {
          console.error('[WS] initial connect failed:', e)
        })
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
