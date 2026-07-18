import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse, delay } from 'msw'
import { server } from '@/test/mocks/server'
import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api/client'
import { useAuthStore } from '@/stores/authStore'

const HEALTH_PATH = '*/api/v1/health'
const NAME_PATH = '*/api/v1/players/name'
const PLAYER_PATH = '*/api/v1/player'
const SETTINGS_PATH = '*/api/v1/settings'

describe('GET リクエストの送信', () => {
  beforeEach(() => {
    useAuthStore.setState({ idToken: null })
  })

  it('成功応答時は ok として本文とステータスを返す', async () => {
    server.use(http.get(HEALTH_PATH, () => HttpResponse.json({ status: 'ok' })))

    const res = await apiGet<{ status: string }>('/api/v1/health')

    expect(res.ok).toBe(true)
    expect(res.data).toEqual({ status: 'ok' })
    expect(res.status).toBe(200)
  })

  it('サーバエラー応答時は ok=false でステータスとエラー文言を返す', async () => {
    server.use(http.get(HEALTH_PATH, () => new HttpResponse(null, { status: 500 })))

    const res = await apiGet('/api/v1/health')

    expect(res.ok).toBe(false)
    expect(res.status).toBe(500)
    expect(res.error).toBe('HTTP 500')
  })

  it('通信失敗時は ok=false でステータス 0 を返す', async () => {
    server.use(http.get(HEALTH_PATH, () => HttpResponse.error()))

    const res = await apiGet('/api/v1/health')

    expect(res.ok).toBe(false)
    expect(res.status).toBe(0)
  })

  it('応答が指定タイムアウトを超えると、失敗としてステータス 0 が返る', async () => {
    server.use(http.get(HEALTH_PATH, async () => {
      await delay(200)
      return HttpResponse.json({ status: 'ok' })
    }))

    const res = await apiGet('/api/v1/health', 50)

    expect(res.ok).toBe(false)
    expect(res.status).toBe(0)
  })

  it('200 応答でも本文が JSON でないと、失敗としてステータス 0 が返る', async () => {
    server.use(http.get(HEALTH_PATH, () => new HttpResponse('not-json', { status: 200 })))

    const res = await apiGet('/api/v1/health')

    expect(res.ok).toBe(false)
    expect(res.status).toBe(0)
  })
})

describe('POST リクエストの送信', () => {
  beforeEach(() => {
    useAuthStore.setState({ idToken: null })
  })

  it('JSON 本文をサーバへ送信し応答本文を返す', async () => {
    let receivedBody: unknown
    server.use(http.post(NAME_PATH, async ({ request }) => {
      receivedBody = await request.json()
      return HttpResponse.json({ id: '1', name: 'Test' })
    }))

    const res = await apiPost<{ id: string; name: string }>('/api/v1/players/name', { name: 'Test' })

    expect(res.ok).toBe(true)
    expect(res.data).toEqual({ id: '1', name: 'Test' })
    expect(receivedBody).toEqual({ name: 'Test' })
  })

  it('通信失敗時は ok=false でステータス 0 を返す', async () => {
    server.use(http.post(NAME_PATH, () => HttpResponse.error()))

    const res = await apiPost('/api/v1/players/name', { name: 'Test' })

    expect(res.ok).toBe(false)
    expect(res.status).toBe(0)
  })
})

describe('PUT / DELETE リクエストの送信', () => {
  beforeEach(() => {
    useAuthStore.setState({ idToken: null })
  })

  it('PUT は JSON 本文とメソッドをサーバへ送り、応答本文を返す', async () => {
    let receivedMethod = ''
    let receivedBody: unknown
    server.use(http.put(SETTINGS_PATH, async ({ request }) => {
      receivedMethod = request.method
      receivedBody = await request.json()
      return HttpResponse.json({ name: 'x' })
    }))

    const res = await apiPut<{ name: string }>('/api/v1/settings', { name: 'x' })

    expect(res.ok).toBe(true)
    expect(receivedMethod).toBe('PUT')
    expect(receivedBody).toEqual({ name: 'x' })
  })

  it('DELETE はメソッド DELETE で送信される', async () => {
    let receivedMethod = ''
    server.use(http.delete(SETTINGS_PATH, ({ request }) => {
      receivedMethod = request.method
      return HttpResponse.json({})
    }))

    const res = await apiDelete('/api/v1/settings')

    expect(res.ok).toBe(true)
    expect(receivedMethod).toBe('DELETE')
  })
})

describe('リクエストヘッダ', () => {
  it('トークン保持時は Authorization ヘッダを付与して送信する', async () => {
    useAuthStore.setState({ idToken: 'test-firebase-token' })
    let receivedAuth: string | null | undefined
    server.use(http.get(PLAYER_PATH, ({ request }) => {
      receivedAuth = request.headers.get('Authorization')
      return HttpResponse.json({})
    }))

    await apiGet('/api/v1/player')

    expect(receivedAuth).toBe('Bearer test-firebase-token')
  })

  it('トークン未保持時は Authorization ヘッダを付与しない', async () => {
    useAuthStore.setState({ idToken: null })
    let receivedAuth: string | null | undefined
    server.use(http.get(HEALTH_PATH, ({ request }) => {
      receivedAuth = request.headers.get('Authorization')
      return HttpResponse.json({})
    }))

    await apiGet('/api/v1/health')

    expect(receivedAuth).toBe(null)
  })

  it('Content-Type application/json を付与して送信する', async () => {
    let receivedContentType: string | null | undefined
    server.use(http.post(NAME_PATH, ({ request }) => {
      receivedContentType = request.headers.get('Content-Type')
      return HttpResponse.json({})
    }))

    await apiPost('/api/v1/players/name', { key: 'value' })

    expect(receivedContentType).toBe('application/json')
  })
})
