import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useAssetSync } from '../useAssetSync'

const MANIFEST_PATH = '*/manifest.json'
const OK_ASSET_PATH = '*/assets/ok.webp'
const FAILING_ASSET_PATH = '*/assets/broken.webp'

const manifest = {
  version: '1',
  assets: {
    '/assets/ok.webp': 'hash-ok-1',
    '/assets/broken.webp': 'hash-broken-1',
  },
}

/** ダウンロード済みアセットの保存先。Cache API は jsdom に無いため差し替える */
function stubAssetCache() {
  vi.stubGlobal('caches', {
    open: async () => ({ put: async () => {} }),
  })
}

describe('起動時のアセット同期', () => {
  beforeEach(() => {
    localStorage.clear()
    stubAssetCache()
    server.use(http.get(MANIFEST_PATH, () => HttpResponse.json(manifest)))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('一部のアセットの取得に失敗すると、失敗件数を添えて同期エラーになる', async () => {
    server.use(
      http.get(OK_ASSET_PATH, () => HttpResponse.text('ok')),
      http.get(FAILING_ASSET_PATH, () => new HttpResponse(null, { status: 500 })),
    )

    const { result } = renderHook(() => useAssetSync())

    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.error).toBe('1件のアセットのダウンロードに失敗しました')
  })

  it('取得に失敗したアセットは、次回の同期でも取得し直される', async () => {
    server.use(
      http.get(OK_ASSET_PATH, () => HttpResponse.text('ok')),
      http.get(FAILING_ASSET_PATH, () => new HttpResponse(null, { status: 500 })),
    )
    const { result: firstRun } = renderHook(() => useAssetSync())
    await waitFor(() => expect(firstRun.current.status).toBe('error'))

    const requestedPaths: string[] = []
    server.use(
      http.get(OK_ASSET_PATH, () => { requestedPaths.push('/assets/ok.webp'); return HttpResponse.text('ok') }),
      http.get(FAILING_ASSET_PATH, () => { requestedPaths.push('/assets/broken.webp'); return HttpResponse.text('ok') }),
    )

    const { result: secondRun } = renderHook(() => useAssetSync())

    await waitFor(() => expect(secondRun.current.status).toBe('ready'))
    expect(requestedPaths).toContain('/assets/broken.webp')
  })

  it('全てのアセットを取得できた後は、次回の同期で取得し直さない', async () => {
    server.use(
      http.get(OK_ASSET_PATH, () => HttpResponse.text('ok')),
      http.get(FAILING_ASSET_PATH, () => HttpResponse.text('ok')),
    )
    const { result: firstRun } = renderHook(() => useAssetSync())
    await waitFor(() => expect(firstRun.current.status).toBe('ready'))

    const requestedPaths: string[] = []
    server.use(
      http.get(OK_ASSET_PATH, () => { requestedPaths.push('/assets/ok.webp'); return HttpResponse.text('ok') }),
      http.get(FAILING_ASSET_PATH, () => { requestedPaths.push('/assets/broken.webp'); return HttpResponse.text('ok') }),
    )

    const { result: secondRun } = renderHook(() => useAssetSync())

    await waitFor(() => expect(secondRun.current.status).toBe('ready'))
    expect(requestedPaths).toEqual([])
  })
})
