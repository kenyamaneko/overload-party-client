import type { WSEnvelope } from '@/types/ws'

// ================================================================
// 設定
// ================================================================

export interface WSClientConfig {
  maxReconnectAttempts?: number
  initialReconnectDelayMs?: number
  maxReconnectDelayMs?: number
  connectionTimeoutMs?: number
}

const DEFAULT_CONFIG: Required<WSClientConfig> = {
  maxReconnectAttempts: 5,
  initialReconnectDelayMs: 1000,
  maxReconnectDelayMs: 16000,
  connectionTimeoutMs: 10000,
}

// ================================================================
// イベント型定義
// ================================================================

export type WSEventMap = {
  connected: () => void
  disconnected: (reason: string) => void
  message: (envelope: WSEnvelope) => void
  error: (error: string) => void
  reconnecting: (attempt: number, maxAttempts: number) => void
  reconnect_failed: () => void
}

type EventName = keyof WSEventMap

// ================================================================
// クライアントインターフェース
// ================================================================

export interface WSClient {
  connect: (host: string, firebaseToken: string) => Promise<void>
  disconnect: () => void
  send: (type: string, data?: unknown) => void
  on: <E extends EventName>(event: E, handler: WSEventMap[E]) => void
  off: <E extends EventName>(event: E, handler: WSEventMap[E]) => void
  isConnected: () => boolean

  // 送信ヘルパー
  sendMatchmakingStart: (deckId: number) => void
  sendMatchmakingCancel: () => void
  sendNPCBattleStart: (deckId: number, npcModel: string) => void
  sendGameEnter: (gameId: string, deckId: number) => void
  sendGameAction: (gameId: string, actionType: string, data?: unknown) => void
  sendStamp: (gameId: string, stampNo: number) => void
  sendPing: () => void

  // 観戦ヘルパー
  sendSpectateJoin: (gameId: string) => void
  sendSpectateLeave: (gameId: string) => void
  sendSpectateStamp: (gameId: string, stampNo: number) => void
}

// ================================================================
// ファクトリ
// ================================================================

export function createWSClient(userConfig?: WSClientConfig): WSClient {
  const config = { ...DEFAULT_CONFIG, ...userConfig }

  // --- 状態 ---
  let ws: WebSocket | null = null
  let host = ''
  let token = ''
  let intentionalDisconnect = false
  let reconnectAttempt = 0
  let isReconnecting = false
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let connectionTimer: ReturnType<typeof setTimeout> | null = null

  // --- イベントリスナー ---
  const listeners: { [E in EventName]: Set<WSEventMap[E]> } = {
    connected: new Set(),
    disconnected: new Set(),
    message: new Set(),
    error: new Set(),
    reconnecting: new Set(),
    reconnect_failed: new Set(),
  }

  // connect() の pending Promise コールバック — disconnect() 時に reject してリーク防止
  let pendingConnect: { resolve: () => void; reject: (err: Error) => void } | null = null

  function emit<E extends EventName>(event: E, ...args: Parameters<WSEventMap[E]>) {
    ;(listeners[event] as Set<WSEventMap[E]>).forEach((fn) =>
      (fn as (...a: Parameters<WSEventMap[E]>) => void)(...args),
    )
  }

  // --- 接続 ---
  function cleanupSocket() {
    if (ws) {
      ws.onopen = null
      ws.onmessage = null
      ws.onerror = null
      ws.onclose = null
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close()
      }
      ws = null
    }
    if (connectionTimer) {
      clearTimeout(connectionTimer)
      connectionTimer = null
    }
  }

  function connectInternal() {
    cleanupSocket()

    const scheme = host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'ws' : 'wss'
    // TODO: トークンを URL に含めるとサーバーログに残る可能性がある。
    // ブラウザ WebSocket API は Authorization ヘッダーを設定できないため、
    // first-message 認証方式への移行をサーバー側と合わせて検討する。
    const url = `${scheme}://${host}/ws?token=${token}`

    ws = new WebSocket(url)

    // 接続タイムアウト
    connectionTimer = setTimeout(() => {
      if (ws && ws.readyState !== WebSocket.OPEN) {
        console.error('[WS] Connection timed out.')
        settlePendingConnect(new Error('Connection timed out'))
        emit('error', 'Connection timed out')
        ws.close()
        if (!intentionalDisconnect) tryReconnect()
      }
    }, config.connectionTimeoutMs)

    const connectedAt = { time: 0 }

    ws.onopen = () => {
      if (import.meta.env.DEV) console.log('[WS] Connected.')
      if (connectionTimer) clearTimeout(connectionTimer)
      connectedAt.time = Date.now()
      // reconnectAttempt はここではリセットしない。
      // リセットは onclose 内で「安定した接続（5秒以上）」だった場合のみ行う。
      // これにより、接続直後に切断が繰り返される場合の無限ループを防止する。
      isReconnecting = false
      settlePendingConnect('resolve')
      emit('connected')
    }

    ws.onmessage = (event: MessageEvent) => {
      const json = typeof event.data === 'string' ? event.data : ''
      if (import.meta.env.DEV) console.log(`[WS] <- ${json}`)

      try {
        const envelope = JSON.parse(json) as WSEnvelope
        emit('message', envelope)
      } catch (e) {
        // JSON パース失敗はプロトコルドリフト（サーバー/クライアントの型不一致）の
        // シグナル。握りつぶさずに error イベントとして emit し、UI 側でユーザーに
        // 通知する。
        const message = e instanceof Error ? e.message : String(e)
        console.error(`[WS] Failed to parse message: ${message}`)
        emit('error', `protocol_error: ${message}`)
      }
    }

    ws.onerror = () => {
      console.error('[WS] Error occurred.')
      settlePendingConnect(new Error('WebSocket error'))
      emit('error', 'WebSocket error')
    }

    ws.onclose = (event) => {
      if (import.meta.env.DEV) console.log(`[WS] Closed: ${event.code} ${event.reason}`)
      if (connectionTimer) clearTimeout(connectionTimer)
      emit('disconnected', `${event.code}: ${event.reason}`)

      // 安定した接続（5秒以上）だった場合のみ reconnect カウンタをリセット
      const wasStable = connectedAt.time > 0 && (Date.now() - connectedAt.time) > 5000
      if (wasStable) {
        reconnectAttempt = 0
      }

      if (!intentionalDisconnect && !isReconnecting) {
        tryReconnect()
      }
    }
  }

  function tryReconnect() {
    if (isReconnecting || intentionalDisconnect) return
    if (reconnectAttempt >= config.maxReconnectAttempts) {
      console.error(`[WS] Max reconnect attempts (${config.maxReconnectAttempts}) reached.`)
      emit('reconnect_failed')
      return
    }

    isReconnecting = true
    reconnectAttempt++

    const delay = Math.min(
      config.initialReconnectDelayMs * Math.pow(2, reconnectAttempt - 1),
      config.maxReconnectDelayMs,
    )

    if (import.meta.env.DEV) console.log(`[WS] Reconnecting in ${delay}ms (attempt ${reconnectAttempt}/${config.maxReconnectAttempts})...`)
    emit('reconnecting', reconnectAttempt, config.maxReconnectAttempts)

    reconnectTimer = setTimeout(() => {
      if (!intentionalDisconnect) {
        connectInternal()
      }
    }, delay)
  }

  // --- 送信 ---
  function send(type: string, data?: unknown) {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.warn(`[WS] Cannot send '${type}': not connected.`)
      return
    }

    const payload = data !== undefined
      ? JSON.stringify({ type, data })
      : JSON.stringify({ type })

    if (import.meta.env.DEV) console.log(`[WS] -> ${payload}`)
    ws.send(payload)
  }

  function settlePendingConnect(result: 'resolve' | Error) {
    if (!pendingConnect) return
    const { resolve, reject } = pendingConnect
    pendingConnect = null
    if (result === 'resolve') resolve()
    else reject(result)
  }

  function createConnectPromise(): Promise<void> {
    // 既に pending な Promise がある場合は同じ結果を共有する Promise を返す
    if (pendingConnect) {
      return new Promise((resolve, reject) => {
        const prev = pendingConnect!
        pendingConnect = {
          resolve: () => { prev.resolve(); resolve() },
          reject: (err) => { prev.reject(err); reject(err) },
        }
      })
    }
    return new Promise((resolve, reject) => {
      pendingConnect = { resolve, reject }
    })
  }

  // --- 公開 API ---
  return {
    connect(h: string, firebaseToken: string): Promise<void> {
      if (ws && ws.readyState === WebSocket.OPEN) {
        return Promise.resolve()
      }
      if (ws && ws.readyState === WebSocket.CONNECTING) {
        return createConnectPromise()
      }
      host = h
      token = firebaseToken
      intentionalDisconnect = false
      reconnectAttempt = 0
      isReconnecting = false
      if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
      connectInternal()
      return createConnectPromise()
    },

    disconnect() {
      intentionalDisconnect = true
      isReconnecting = false
      if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
      settlePendingConnect(new Error('Disconnected'))
      cleanupSocket()
    },

    send,

    on<E extends EventName>(event: E, handler: WSEventMap[E]) {
      (listeners[event] as Set<WSEventMap[E]>).add(handler)
    },

    off<E extends EventName>(event: E, handler: WSEventMap[E]) {
      (listeners[event] as Set<WSEventMap[E]>).delete(handler)
    },

    isConnected: () => ws !== null && ws.readyState === WebSocket.OPEN,

    // 送信ヘルパー
    sendMatchmakingStart: (deckId) => send('matchmaking_start', { deck_id: deckId }),
    sendMatchmakingCancel: () => send('matchmaking_cancel'),
    sendNPCBattleStart: (deckId, npcModel) => send('npc_battle_start', { deck_id: deckId, npc_model: npcModel }),
    sendGameEnter: (gameId, deckId) => send('game_enter', { game_id: gameId, deck_id: deckId }),
    sendGameAction: (gameId, actionType, data) =>
      send('game_action', { game_id: gameId, action_type: actionType, data: data ?? {} }),
    sendStamp: (gameId, stampNo) =>
      send('use_stamp', { game_id: gameId, stamp_no: stampNo }),
    sendPing: () => send('ping'),

    // 観戦ヘルパー
    sendSpectateJoin: (gameId) => send('spectate_join', { game_id: gameId }),
    sendSpectateLeave: (gameId) => send('spectate_leave', { game_id: gameId }),
    sendSpectateStamp: (gameId, stampNo) =>
      send('spectate_stamp', { game_id: gameId, stamp_no: stampNo }),
  }
}
