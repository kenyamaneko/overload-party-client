import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createWSClient } from '@/lib/ws/client'

// WebSocket のモック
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
    // 非同期接続をシミュレート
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

type WSClientInstance = ReturnType<typeof createWSClient>

describe('WebSocket クライアントの生成・接続・切断', () => {
  it('生成直後のクライアントは未接続である', () => {
    const client = createWSClient()
    expect(client).toBeDefined()
    expect(client.isConnected()).toBe(false)
  })

  it('イベントリスナーを登録して解除してもエラーにならない', () => {
    const client = createWSClient()
    const handler = vi.fn()

    client.on('connected', handler)
    client.off('connected', handler)
    // エラーは発生しないはず
  })

  it('接続すると connected イベントが発火し接続済みになる', async () => {
    const client = createWSClient()
    const onConnected = vi.fn()
    client.on('connected', onConnected)

    client.connect('localhost:8080', 'test-token')

    await vi.waitFor(() => {
      expect(onConnected).toHaveBeenCalledOnce()
    })

    expect(client.isConnected()).toBe(true)
  })

  it('接続後に切断すると未接続状態に戻る', async () => {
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
})

describe('メッセージ送信', () => {
  it('sendMatchmakingStart を呼ぶと type=matchmaking_start と deck_id を含むペイロードが送信される', async () => {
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

  it('切断中に送信すると not connected を含む警告が出る', () => {
    const client = createWSClient()
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    client.sendMatchmakingStart(1)
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('not connected'))
    warnSpy.mockRestore()
  })

  it.each<{ methodName: string; send: (client: WSClientInstance) => void }>([
    { methodName: 'sendMatchmakingStart', send: (client) => client.sendMatchmakingStart(1) },
    { methodName: 'sendMatchmakingCancel', send: (client) => client.sendMatchmakingCancel() },
    { methodName: 'sendGameEnter', send: (client) => client.sendGameEnter('game-1', 1) },
    { methodName: 'sendPing', send: (client) => client.sendPing() },
  ])('切断中に $methodName を呼び出しても例外を投げない', ({ send }) => {
    const client = createWSClient()
    expect(() => send(client)).not.toThrow()
  })
})

describe('再接続', () => {
  it('予期しない切断 (code 1006) のとき reconnecting イベントが試行回数 (1, 3) 付きで発火する', async () => {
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

    expect(onReconnecting).toHaveBeenCalledOnce()
    expect(onReconnecting).toHaveBeenCalledWith(1, 3)

    vi.useRealTimers()
  })

  it('意図的に切断したときは reconnecting イベントが発火しない', async () => {
    const client = createWSClient()
    const onConnected = vi.fn()
    const onReconnecting = vi.fn()
    client.on('connected', onConnected)
    client.on('reconnecting', onReconnecting)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    client.disconnect()
    expect(onReconnecting).not.toHaveBeenCalled()
  })

  it('既に接続済みのとき再度 connect しても connected は 1 回しか発火しない', async () => {
    const client = createWSClient()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    client.connect('localhost:8080', 'test-token')
    expect(onConnected).toHaveBeenCalledOnce()
  })
})

describe('受信メッセージの処理', () => {
  it('正しい JSON を受信すると message イベントでエンベロープがそのまま渡される', async () => {
    const client = createWSClient()
    const onMessage = vi.fn()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.on('message', onMessage)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    const envelope = { type: 'match_found', data: { game_id: 'g1', player1_id: 'p1', player2_id: 'p2' } }
    const wsInstance = MockWebSocket.lastInstance!
    wsInstance.onmessage?.({ data: JSON.stringify(envelope) })

    expect(onMessage).toHaveBeenCalledOnce()
    expect(onMessage).toHaveBeenCalledWith(envelope)
  })

  it('不正な JSON を受信しても message イベントは発火しない', async () => {
    const client = createWSClient()
    const onMessage = vi.fn()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.on('message', onMessage)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    const wsInstance = MockWebSocket.lastInstance!
    wsInstance.onmessage?.({ data: 'not-valid-json{{{' })

    expect(onMessage).not.toHaveBeenCalled()
  })
})
