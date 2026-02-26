import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createWSClient } from '@/lib/ws/client'

// Mock WebSocket
class MockWebSocket {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3

  readyState = MockWebSocket.CONNECTING
  url: string
  onopen: (() => void) | null = null
  onclose: ((event: { code: number; reason: string }) => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onerror: (() => void) | null = null

  constructor(url: string) {
    this.url = url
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
    expect(() => client.sendMatchmakingStart('deck-1')).not.toThrow()
    expect(() => client.sendMatchmakingCancel()).not.toThrow()
    expect(() => client.sendGameEnter('game-1', 'deck-1')).not.toThrow()
    expect(() => client.sendPing()).not.toThrow()
  })
})
