import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error'

export interface ConnectionState {
  status: ConnectionStatus
  reconnectAttempt: number
  lastError: string | null

  setConnected: () => void
  setDisconnected: (reason?: string) => void
  setConnecting: () => void
  setReconnecting: (attempt: number) => void
  setError: (error: string) => void
}

/** useConnectionStore は WebSocket 接続状態を管理するストアです */
export const useConnectionStore = create<ConnectionState>()(
  devtools(
    (set) => ({
      status: 'disconnected',
      reconnectAttempt: 0,
      lastError: null,

      setConnected: () =>
        set(
          { status: 'connected', reconnectAttempt: 0, lastError: null },
          undefined,
          'connection/connected',
        ),

      setDisconnected: (reason) =>
        set(
          { status: 'disconnected', lastError: reason ?? null },
          undefined,
          'connection/disconnected',
        ),

      setConnecting: () =>
        set({ status: 'connecting' }, undefined, 'connection/connecting'),

      setReconnecting: (attempt) =>
        set(
          { status: 'reconnecting', reconnectAttempt: attempt },
          undefined,
          'connection/reconnecting',
        ),

      setError: (error) =>
        set(
          { status: 'error', lastError: error },
          undefined,
          'connection/error',
        ),
    }),
    { name: 'ConnectionStore' },
  ),
)
