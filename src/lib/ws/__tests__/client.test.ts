import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createWSClient } from '@/lib/ws/client'

// Mock WebSocket
class MockWebSocket {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3

  /** Track the last created instance so tests can access its spies */
  static lastInstance: MockWebSocket | null = null

  readyState = MockWebSocket.CONNECTING
  url: string
  onopen: (() => void) | null = null
  onclose: ((event: { code: number; reason: string }) => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onerror: (() => void) | null = null

  constructor(url: string) {
    this.url = url
    MockWebSocket.lastInstance = this
    // Simulate async connection
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN
      this.onopen?.()
    }, 0)
  }

  send = vi.fn()

  close() {
    this.readyState = MockWebSocket.CLOSED
    this.onclose?.({ code: 1000, reason: 'Normal closure' })
  }
}

beforeEach(() => {
  vi.stubGlobal('WebSocket', MockWebSocket)
})

describe('createWSClient', () => {
  it('should create a client instance', () => {
    const client = createWSClient()
    expect(client).toBeDefined()
    expect(client.isConnected()).toBe(false)
  })

  it('should register and unregister event listeners', () => {
    const client = createWSClient()
    const handler = vi.fn()

    client.on('connected', handler)
    client.off('connected', handler)
    // No error should occur
  })

  it('should connect and emit connected event', async () => {
    const client = createWSClient()
    const onConnected = vi.fn()
    client.on('connected', onConnected)

    client.connect('localhost:8080', 'test-token')

    // Wait for async connection
    await vi.waitFor(() => {
      expect(onConnected).toHaveBeenCalledOnce()
    })

    expect(client.isConnected()).toBe(true)
  })

  it('should disconnect cleanly', async () => {
    const client = createWSClient()
    const onConnected = vi.fn()
    const onDisconnected = vi.fn()
    client.on('connected', onConnected)
    client.on('disconnected', onDisconnected)

    client.connect('localhost:8080', 'test-token')

    await vi.waitFor(() => {
      expect(onConnected).toHaveBeenCalledOnce()
    })

    client.disconnect()
    expect(client.isConnected()).toBe(false)
  })

  it('should have convenience send methods', () => {
    const client = createWSClient()
    // These should not throw even when disconnected
    expect(() => client.sendMatchmakingStart(1)).not.toThrow()
    expect(() => client.sendMatchmakingCancel()).not.toThrow()
    expect(() => client.sendGameEnter('game-1', 1)).not.toThrow()
    expect(() => client.sendPing()).not.toThrow()
  })
})

describe('send payload verification', () => {
  it('should send matchmaking_start with correct payload', async () => {
    const client = createWSClient()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    client.sendMatchmakingStart(42)

    const wsInstance = MockWebSocket.lastInstance!
    expect(wsInstance.send).toHaveBeenCalledOnce()
    const sentPayload = JSON.parse(wsInstance.send.mock.calls[0]![0])
    expect(sentPayload).toEqual({
      type: 'matchmaking_start',
      data: { deck_id: 42 },
    })
  })

  it('should warn when sending while disconnected', () => {
    const client = createWSClient()
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    client.sendMatchmakingStart(1)
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('not connected'))
    warnSpy.mockRestore()
  })
})

describe('reconnection', () => {
  it('should attempt reconnect after unexpected disconnect', async () => {
    vi.useFakeTimers()
    const client = createWSClient({ maxReconnectAttempts: 3, initialReconnectDelayMs: 100 })
    const onReconnecting = vi.fn()
    client.on('reconnecting', onReconnecting)
    client.connect('localhost:8080', 'test-token')

    // Wait for connection (setTimeout(0) in MockWebSocket constructor)
    await vi.advanceTimersByTimeAsync(0)

    // Simulate unexpected close (server-side disconnect, code 1006)
    const wsInstance = MockWebSocket.lastInstance!
    wsInstance.readyState = MockWebSocket.CLOSED
    wsInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })

    // reconnecting event should have been emitted synchronously
    expect(onReconnecting).toHaveBeenCalledOnce()
    expect(onReconnecting).toHaveBeenCalledWith(1, 3)

    vi.useRealTimers()
  })

  it('should not reconnect after intentional disconnect', async () => {
    const client = createWSClient()
    const onConnected = vi.fn()
    const onReconnecting = vi.fn()
    client.on('connected', onConnected)
    client.on('reconnecting', onReconnecting)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    client.disconnect()
    // Should not trigger reconnecting
    expect(onReconnecting).not.toHaveBeenCalled()
  })

  it('should not connect when already connected', async () => {
    const client = createWSClient()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    // Try to connect again
    client.connect('localhost:8080', 'test-token')
    // Should still only have been called once
    expect(onConnected).toHaveBeenCalledOnce()
  })
})

describe('message handling', () => {
  it('should emit message event on valid JSON', async () => {
    const client = createWSClient()
    const onMessage = vi.fn()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.on('message', onMessage)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    // Simulate receiving a server message
    const envelope = { type: 'match_found', data: { game_id: 'g1', player1_id: 'p1', player2_id: 'p2' } }
    const wsInstance = MockWebSocket.lastInstance!
    wsInstance.onmessage?.({ data: JSON.stringify(envelope) })

    expect(onMessage).toHaveBeenCalledOnce()
    expect(onMessage).toHaveBeenCalledWith(envelope)
  })

  it('should not emit message event on invalid JSON', async () => {
    const client = createWSClient()
    const onMessage = vi.fn()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.on('message', onMessage)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    // Simulate receiving invalid JSON
    const wsInstance = MockWebSocket.lastInstance!
    wsInstance.onmessage?.({ data: 'not-valid-json{{{' })

    expect(onMessage).not.toHaveBeenCalled()
  })
})
