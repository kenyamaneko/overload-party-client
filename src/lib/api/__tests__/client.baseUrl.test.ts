import { describe, it, expect, afterEach, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'

/** 設定値の反映を確かめるため、環境変数を差し替えたうえでモジュールを読み直す */
async function importClientWith(env: { isDev: boolean; baseUrl?: string }) {
  vi.stubEnv('DEV', env.isDev)
  vi.stubEnv('PROD', !env.isDev)
  vi.stubEnv('VITE_API_BASE_URL', env.baseUrl)
  vi.resetModules()
  return await import('@/lib/api/client')
}

describe('API 接続先の設定', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('本番ビルドで接続先が未設定のとき、設定不足として読み込みに失敗する', async () => {
    await expect(importClientWith({ isDev: false })).rejects.toThrow(
      'VITE_API_BASE_URL is not configured',
    )
  })

  it('本番ビルドで接続先が設定されているとき、その接続先にリクエストが送られる', async () => {
    server.use(
      http.get('https://api.example.test/api/v1/ping', () => HttpResponse.json({ pong: true })),
    )

    const { apiGet } = await importClientWith({ isDev: false, baseUrl: 'https://api.example.test' })
    const res = await apiGet<{ pong: boolean }>('/api/v1/ping')

    expect(res.ok).toBe(true)
    expect(res.data).toEqual({ pong: true })
  })

  it('ローカル開発で接続先が未設定のとき、localhost へリクエストが送られる', async () => {
    server.use(
      http.get('http://localhost:9001/api/v1/ping', () => HttpResponse.json({ pong: true })),
    )

    const { apiGet } = await importClientWith({ isDev: true })
    const res = await apiGet<{ pong: boolean }>('/api/v1/ping')

    expect(res.ok).toBe(true)
    expect(res.data).toEqual({ pong: true })
  })
})
