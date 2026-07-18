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

/** 接続タイムアウトを検証するため、MockWebSocket と異なり自動で open しない変種 */
class StalledMockWebSocket {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3

  static lastInstance: StalledMockWebSocket | null = null

  readyState = StalledMockWebSocket.CONNECTING
  url: string
  onopen: (() => void) | null = null
  onclose: ((event: { code: number; reason: string }) => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onerror: (() => void) | null = null

  constructor(url: string) {
    this.url = url
    StalledMockWebSocket.lastInstance = this
  }

  send = vi.fn()

  close() {
    this.readyState = StalledMockWebSocket.CLOSED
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

  it.each<{ name: string; invoke: (client: WSClientInstance) => void; expected: unknown }>([
    {
      name: 'マッチング中止を送ると、data なしの type だけが送信される',
      invoke: (client) => client.sendMatchmakingCancel(),
      expected: { type: 'matchmaking_cancel' },
    },
    {
      name: 'NPC 対戦開始を送ると、deck_id と npc_model が送信される',
      invoke: (client) => client.sendNPCBattleStart(42, 'SHE-easy'),
      expected: { type: 'npc_battle_start', data: { deck_id: 42, npc_model: 'SHE-easy' } },
    },
    {
      name: '対戦入室を送ると、game_id と deck_id が送信される',
      invoke: (client) => client.sendGameEnter('TST-GAME-0001', 42),
      expected: { type: 'game_enter', data: { game_id: 'TST-GAME-0001', deck_id: 42 } },
    },
    {
      name: 'ゲーム操作をデータ付きで送ると、game_id・action_type・data がそのまま送信される',
      invoke: (client) => client.sendGameAction('TST-GAME-0001', 'play_card', { cardInstanceId: 'h1' }),
      expected: {
        type: 'game_action',
        data: { game_id: 'TST-GAME-0001', action_type: 'play_card', data: { cardInstanceId: 'h1' } },
      },
    },
    {
      name: 'ゲーム操作をデータ省略で送ると、data は空オブジェクトになる',
      invoke: (client) => client.sendGameAction('TST-GAME-0001', 'end_phase'),
      expected: {
        type: 'game_action',
        data: { game_id: 'TST-GAME-0001', action_type: 'end_phase', data: {} },
      },
    },
    {
      name: 'スタンプを送ると、game_id と stamp_no が送信される',
      invoke: (client) => client.sendStamp('TST-GAME-0001', 3),
      expected: { type: 'use_stamp', data: { game_id: 'TST-GAME-0001', stamp_no: 3 } },
    },
    {
      name: 'ping を送ると、data なしの type だけが送信される',
      invoke: (client) => client.sendPing(),
      expected: { type: 'ping' },
    },
  ])('$name', async ({ invoke, expected }) => {
    const client = createWSClient()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    invoke(client)

    const wsInstance = MockWebSocket.lastInstance!
    const sentPayload = JSON.parse(wsInstance.send.mock.calls[0]![0])
    expect(sentPayload).toEqual(expected)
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

  it('再接続が上限 (設定 2 回) まで失敗すると、再接続打ち切りイベントが通知される', async () => {
    vi.useFakeTimers()
    const client = createWSClient({ maxReconnectAttempts: 2, initialReconnectDelayMs: 100 })
    const onReconnecting = vi.fn()
    const onReconnectFailed = vi.fn()
    client.on('reconnecting', onReconnecting)
    client.on('reconnect_failed', onReconnectFailed)
    client.connect('localhost:8080', 'test-token')
    await vi.advanceTimersByTimeAsync(0)

    const failLastInstance = () => {
      const wsInstance = MockWebSocket.lastInstance!
      wsInstance.readyState = MockWebSocket.CLOSED
      wsInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })
    }

    // 失敗のたびに再接続タイマーの遅延分を進める。再接続タイマーのコールバック内で
    // 生成される新インスタンスの自動 open (setTimeout 0) は同一 tick 内では発火しない
    // ため、1ms 分の別呼び出しで flush してから次の失敗を起こす。
    failLastInstance()
    await vi.advanceTimersByTimeAsync(100)
    await vi.advanceTimersByTimeAsync(1)
    failLastInstance()
    await vi.advanceTimersByTimeAsync(200)
    await vi.advanceTimersByTimeAsync(1)
    failLastInstance()

    expect(onReconnecting).toHaveBeenNthCalledWith(1, 1, 2)
    expect(onReconnecting).toHaveBeenNthCalledWith(2, 2, 2)
    expect(onReconnecting).toHaveBeenCalledTimes(2)
    expect(onReconnectFailed).toHaveBeenCalledOnce()

    vi.useRealTimers()
  })

  it('再接続の待ち時間は 100ms→200ms と倍増する', async () => {
    vi.useFakeTimers()
    const client = createWSClient({ maxReconnectAttempts: 5, initialReconnectDelayMs: 100 })
    client.connect('localhost:8080', 'test-token')
    await vi.advanceTimersByTimeAsync(0)

    const firstInstance = MockWebSocket.lastInstance!
    firstInstance.readyState = MockWebSocket.CLOSED
    firstInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })

    await vi.advanceTimersByTimeAsync(99)
    expect(MockWebSocket.lastInstance).toBe(firstInstance)
    await vi.advanceTimersByTimeAsync(1)
    const secondInstance = MockWebSocket.lastInstance!
    expect(secondInstance).not.toBe(firstInstance)
    await vi.advanceTimersByTimeAsync(1)

    secondInstance.readyState = MockWebSocket.CLOSED
    secondInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })

    await vi.advanceTimersByTimeAsync(199)
    expect(MockWebSocket.lastInstance).toBe(secondInstance)
    await vi.advanceTimersByTimeAsync(1)
    expect(MockWebSocket.lastInstance).not.toBe(secondInstance)

    vi.useRealTimers()
  })

  it('待ち時間は上限 150ms で頭打ちになる', async () => {
    vi.useFakeTimers()
    const client = createWSClient({
      maxReconnectAttempts: 5,
      initialReconnectDelayMs: 100,
      maxReconnectDelayMs: 150,
    })
    client.connect('localhost:8080', 'test-token')
    await vi.advanceTimersByTimeAsync(0)

    const firstInstance = MockWebSocket.lastInstance!
    firstInstance.readyState = MockWebSocket.CLOSED
    firstInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })
    await vi.advanceTimersByTimeAsync(100)

    const secondInstance = MockWebSocket.lastInstance!
    expect(secondInstance).not.toBe(firstInstance)
    await vi.advanceTimersByTimeAsync(1)
    secondInstance.readyState = MockWebSocket.CLOSED
    secondInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })

    await vi.advanceTimersByTimeAsync(149)
    expect(MockWebSocket.lastInstance).toBe(secondInstance)
    await vi.advanceTimersByTimeAsync(1)
    expect(MockWebSocket.lastInstance).not.toBe(secondInstance)

    vi.useRealTimers()
  })

  it('接続が 5000ms 以下で切れると、試行カウンタは引き継がれる', async () => {
    vi.useFakeTimers()
    const client = createWSClient({ initialReconnectDelayMs: 10 })
    const onReconnecting = vi.fn()
    client.on('reconnecting', onReconnecting)
    client.connect('localhost:8080', 'test-token')
    await vi.advanceTimersByTimeAsync(0)

    let wsInstance = MockWebSocket.lastInstance!
    wsInstance.readyState = MockWebSocket.CLOSED
    wsInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })
    expect(onReconnecting).toHaveBeenNthCalledWith(1, 1, 5)

    await vi.advanceTimersByTimeAsync(10)
    await vi.advanceTimersByTimeAsync(1)
    wsInstance = MockWebSocket.lastInstance!
    await vi.advanceTimersByTimeAsync(5000)
    wsInstance.readyState = MockWebSocket.CLOSED
    wsInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })

    expect(onReconnecting).toHaveBeenNthCalledWith(2, 2, 5)

    vi.useRealTimers()
  })

  it('接続が 5001ms 以上続いてから切れると、試行カウンタは 1 に戻る', async () => {
    vi.useFakeTimers()
    const client = createWSClient({ initialReconnectDelayMs: 10 })
    const onReconnecting = vi.fn()
    client.on('reconnecting', onReconnecting)
    client.connect('localhost:8080', 'test-token')
    await vi.advanceTimersByTimeAsync(0)

    let wsInstance = MockWebSocket.lastInstance!
    wsInstance.readyState = MockWebSocket.CLOSED
    wsInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })
    expect(onReconnecting).toHaveBeenNthCalledWith(1, 1, 5)

    await vi.advanceTimersByTimeAsync(10)
    await vi.advanceTimersByTimeAsync(1)
    wsInstance = MockWebSocket.lastInstance!
    await vi.advanceTimersByTimeAsync(5001)
    wsInstance.readyState = MockWebSocket.CLOSED
    wsInstance.onclose?.({ code: 1006, reason: 'Abnormal closure' })

    expect(onReconnecting).toHaveBeenNthCalledWith(2, 1, 5)

    vi.useRealTimers()
  })
})

describe('接続失敗', () => {
  it('設定した接続タイムアウトを超えると、Connection timed out のエラーイベントが通知され connect の Promise が reject される', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('WebSocket', StalledMockWebSocket)
    const client = createWSClient({ connectionTimeoutMs: 50 })
    const onError = vi.fn()
    client.on('error', onError)

    const connectPromise = client.connect('localhost:8080', 'test-token')
    const rejection = expect(connectPromise).rejects.toThrow('Connection timed out')

    await vi.advanceTimersByTimeAsync(50)
    await rejection

    expect(onError).toHaveBeenCalledWith('Connection timed out')

    vi.useRealTimers()
  })

  it('ソケットがエラーを起こすと、WebSocket error のエラーイベントが通知される', async () => {
    const client = createWSClient()
    const onError = vi.fn()
    client.on('error', onError)
    const connectPromise = client.connect('localhost:8080', 'test-token')
    connectPromise.catch(() => {})

    const wsInstance = MockWebSocket.lastInstance!
    wsInstance.onerror?.()

    expect(onError).toHaveBeenCalledWith('WebSocket error')
  })
})

describe('接続先 scheme の選択', () => {
  it.each<{ name: string; host: string; expectedPrefix: string }>([
    {
      name: '接続先が localhost のとき、ws で接続する',
      host: 'localhost:8080',
      expectedPrefix: 'ws://localhost:8080/ws?token=',
    },
    {
      name: '接続先が 127.0.0.1 のとき、ws で接続する',
      host: '127.0.0.1:8080',
      expectedPrefix: 'ws://127.0.0.1:8080/ws?token=',
    },
    {
      name: '接続先が外部ホストのとき、wss で接続する',
      host: 'gw.example.com',
      expectedPrefix: 'wss://gw.example.com/ws?token=',
    },
  ])('$name', ({ host, expectedPrefix }) => {
    const client = createWSClient()
    client.connect(host, 'test-token')

    expect(MockWebSocket.lastInstance!.url.startsWith(expectedPrefix)).toBe(true)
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

  it('壊れた JSON を受信すると、protocol_error: で始まるエラーイベントが通知される', async () => {
    const client = createWSClient()
    const onError = vi.fn()
    const onConnected = vi.fn()
    client.on('connected', onConnected)
    client.on('error', onError)
    client.connect('localhost:8080', 'test-token')
    await vi.waitFor(() => { expect(onConnected).toHaveBeenCalledOnce() })

    const wsInstance = MockWebSocket.lastInstance!
    wsInstance.onmessage?.({ data: 'not-valid-json{{{' })

    expect(onError).toHaveBeenCalledOnce()
    expect(onError).toHaveBeenCalledWith(expect.stringMatching(/^protocol_error: /))
  })
})
