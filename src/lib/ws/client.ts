import type { WSEnvelope } from '@/types/ws'

// ================================================================
// Configuration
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
// Event types
// ================================================================

export type WSEventMap = {
  connected: () => void
  disconnected: (reason: string) => void
  message: (envelope: WSEnvelope) => void
  error: (error: string) => void
  reconnecting: (attempt: number, maxAttempts: number) => void
}

type EventName = keyof WSEventMap

// ================================================================
// Client interface
// ================================================================

export interface WSClient {
  connect: (host: string, firebaseToken: string) => void
  disconnect: () => void
  send: (type: string, data?: unknown) => void
  on: <E extends EventName>(event: E, handler: WSEventMap[E]) => void
  off: <E extends EventName>(event: E, handler: WSEventMap[E]) => void
  isConnected: () => boolean

  // Convenience send helpers
  sendMatchmakingStart: (deckId: number) => void
  sendMatchmakingCancel: () => void
  sendNPCBattleStart: (deckId: number, npcFaction: string) => void
  sendGameEnter: (gameId: string, deckId: number) => void
  sendSelectStarters: (gameId: string, frontendCardNo: number, backendCardNo: number, frontendChoiceData?: { option: string }, backendChoiceData?: { option: string }) => void
  sendGameAction: (gameId: string, actionType: string, data?: unknown) => void
  sendStamp: (gameId: string, stampNo: number) => void
  sendPing: () => void
}

// ================================================================
// Factory
// ================================================================

export function createWSClient(userConfig?: WSClientConfig): WSClient {
  const config = { ...DEFAULT_CONFIG, ...userConfig }

  // --- State ---
  let ws: WebSocket | null = null
  let host = ''
  let token = ''
  let intentionalDisconnect = false
  let reconnectAttempt = 0
  let isReconnecting = false
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let connectionTimer: ReturnType<typeof setTimeout> | null = null

  // --- Event listeners ---
  const listeners: { [E in EventName]: Set<WSEventMap[E]> } = {
    connected: new Set(),
    disconnected: new Set(),
    message: new Set(),
    error: new Set(),
    reconnecting: new Set(),
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function emit<E extends EventName>(event: E, ...args: any[]) {
    const set = listeners[event] as Set<(...a: unknown[]) => void>
    set.forEach((fn) => fn(...args))
  }

  // --- Connection ---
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
    const url = `${scheme}://${host}/ws?token=${token}`

    ws = new WebSocket(url)

    // Connection timeout
    connectionTimer = setTimeout(() => {
      if (ws && ws.readyState !== WebSocket.OPEN) {
        console.error('[WS] Connection timed out.')
        emit('error', 'Connection timed out')
        ws.close()
        if (!intentionalDisconnect) tryReconnect()
      }
    }, config.connectionTimeoutMs)

    const connectedAt = { time: 0 }

    ws.onopen = () => {
      console.log('[WS] Connected.')
      if (connectionTimer) clearTimeout(connectionTimer)
      connectedAt.time = Date.now()
      // Only reset reconnect counter if the connection was stable (>5s)
      // This prevents infinite reconnect loops when server immediately closes
      isReconnecting = false
      emit('connected')
    }

    ws.onmessage = (event: MessageEvent) => {
      const json = typeof event.data === 'string' ? event.data : ''
      console.log(`[WS] <- ${json}`)

      try {
        const envelope = JSON.parse(json) as WSEnvelope
        emit('message', envelope)
      } catch (e) {
        console.error(`[WS] Failed to parse message: ${e}`)
      }
    }

    ws.onerror = () => {
      console.error('[WS] Error occurred.')
      emit('error', 'WebSocket error')
    }

    ws.onclose = (event) => {
      console.log(`[WS] Closed: ${event.code} ${event.reason}`)
      if (connectionTimer) clearTimeout(connectionTimer)
      emit('disconnected', `${event.code}: ${event.reason}`)

      // Reset reconnect counter only if the connection was stable (>5s)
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
      emit('error', 'Max reconnect attempts reached')
      return
    }

    isReconnecting = true
    reconnectAttempt++

    const delay = Math.min(
      config.initialReconnectDelayMs * Math.pow(2, reconnectAttempt - 1),
      config.maxReconnectDelayMs,
    )

    console.log(`[WS] Reconnecting in ${delay}ms (attempt ${reconnectAttempt}/${config.maxReconnectAttempts})...`)
    emit('reconnecting', reconnectAttempt, config.maxReconnectAttempts)

    reconnectTimer = setTimeout(() => {
      if (!intentionalDisconnect) {
        connectInternal()
      }
    }, delay)
  }

  // --- Send ---
  function send(type: string, data?: unknown) {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.warn(`[WS] Cannot send '${type}': not connected.`)
      emit('error', `Cannot send '${type}': not connected`)
      return
    }

    const payload = data !== undefined
      ? JSON.stringify({ type, data })
      : JSON.stringify({ type })

    console.log(`[WS] -> ${payload}`)
    ws.send(payload)
  }

  // --- Public API ---
  return {
    connect(h: string, firebaseToken: string) {
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        console.warn('[WS] Already connected or connecting.')
        return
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
    },

    disconnect() {
      intentionalDisconnect = true
      isReconnecting = false
      if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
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

    // Convenience helpers
    sendMatchmakingStart: (deckId) => send('matchmaking_start', { deck_id: deckId }),
    sendMatchmakingCancel: () => send('matchmaking_cancel'),
    sendNPCBattleStart: (deckId, npcFaction) => send('npc_battle_start', { deck_id: deckId, npc_faction: npcFaction }),
    sendGameEnter: (gameId, deckId) => send('game_enter', { game_id: gameId, deck_id: deckId }),
    sendSelectStarters: (gameId, frontendCardNo, backendCardNo, frontendChoiceData, backendChoiceData) =>
      send('select_starters', {
        game_id: gameId,
        frontend_card_no: frontendCardNo,
        backend_card_no: backendCardNo,
        ...(frontendChoiceData && { frontend_choice_data: frontendChoiceData }),
        ...(backendChoiceData && { backend_choice_data: backendChoiceData }),
      }),
    sendGameAction: (gameId, actionType, data) =>
      send('game_action', { game_id: gameId, action_type: actionType, data: data ?? {} }),
    sendStamp: (gameId, stampNo) =>
      send('use_stamp', { game_id: gameId, stamp_no: stampNo }),
    sendPing: () => send('ping'),
  }
}
