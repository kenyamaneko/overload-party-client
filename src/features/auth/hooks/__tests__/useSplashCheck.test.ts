import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { act } from 'react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useSplashCheck } from '../useSplashCheck'
import { useAppStore } from '@/stores/appStore'

const HEALTH_PATH = '*/health'
const VERSION_PATH = '*/api/v1/version'

const okHealth = { status: 'ok' as const }
const okVersion = { minimumVersion: '1.0.0', latestVersion: '1.0.0', forceUpdate: false, storeUrl: '' }

describe('スプラッシュ起動チェック', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useAppStore.setState({
      screen: 'splash',
      maintenanceMessage: null,
      maintenanceEndTime: null,
      storeUrl: null,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('ヘルスチェックが正常なら、タイトル画面になる', async () => {
    server.use(
      http.get(HEALTH_PATH, () => HttpResponse.json(okHealth)),
      http.get(VERSION_PATH, () => HttpResponse.json(okVersion)),
    )

    renderHook(() => useSplashCheck())
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500)
    })

    expect(useAppStore.getState().screen).toBe('title')
  })

  it('ヘルスチェックが maintenance を返すと、メンテナンス画面になりメッセージを保持する', async () => {
    server.use(
      http.get(HEALTH_PATH, () => HttpResponse.json({ status: 'maintenance', message: 'メンテナンス中です' })),
      http.get(VERSION_PATH, () => HttpResponse.json(okVersion)),
    )

    renderHook(() => useSplashCheck())
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500)
    })

    expect(useAppStore.getState().screen).toBe('maintenance')
    expect(useAppStore.getState().maintenanceMessage).toBe('メンテナンス中です')
  })

  it('バージョンチェックが強制更新を返すと、強制更新画面になりストア URL を保持する', async () => {
    server.use(
      http.get(HEALTH_PATH, () => HttpResponse.json(okHealth)),
      http.get(VERSION_PATH, () => HttpResponse.json({ ...okVersion, forceUpdate: true, storeUrl: 'https://store.example.com/app' })),
    )

    renderHook(() => useSplashCheck())
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500)
    })

    expect(useAppStore.getState().screen).toBe('force_update')
    expect(useAppStore.getState().storeUrl).toBe('https://store.example.com/app')
  })

  it('サーバに到達できないと、接続エラー画面になる', async () => {
    server.use(
      http.get(HEALTH_PATH, () => HttpResponse.error()),
      http.get(VERSION_PATH, () => HttpResponse.error()),
    )

    renderHook(() => useSplashCheck())
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500)
    })

    expect(useAppStore.getState().screen).toBe('connection_error')
  })

  it('ヘルスチェックだけが 500 で失敗すると、接続エラー画面になる', async () => {
    server.use(
      http.get(HEALTH_PATH, () => new HttpResponse(null, { status: 500 })),
      http.get(VERSION_PATH, () => HttpResponse.json(okVersion)),
    )

    renderHook(() => useSplashCheck())
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500)
    })

    expect(useAppStore.getState().screen).toBe('connection_error')
  })

  it('バージョンチェックだけが 500 で失敗すると、強制更新を判定できないため接続エラー画面になる', async () => {
    server.use(
      http.get(HEALTH_PATH, () => HttpResponse.json(okHealth)),
      http.get(VERSION_PATH, () => new HttpResponse(null, { status: 500 })),
    )

    renderHook(() => useSplashCheck())
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500)
    })

    expect(useAppStore.getState().screen).toBe('connection_error')
  })
})
