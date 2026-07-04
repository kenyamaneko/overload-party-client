import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { apiGet } from '@/lib/api/client'
import { useAuthStore } from '@/stores/authStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'

// vi.stubGlobal('fetch') で fetch 呼び出し引数を検証する代わりに、MSW でネットワーク境界を
// 差し替え、実 client.ts を通した結果 (ダイアログ状態・認証状態) を観測して検証するサンプル。
const ME_PATH = '*/api/v1/account/me'

describe('api client のトークン失効応答時の振る舞い', () => {
  beforeEach(() => {
    useAuthStore.setState({ uid: 'u1', idToken: 'valid-token', displayName: null, isLoading: false })
    useErrorDialogStore.getState().clearError()
  })

  it('401 応答時はトークン失効メッセージでエラーダイアログを開く', async () => {
    server.use(http.get(ME_PATH, () => new HttpResponse(null, { status: 401 })))

    await apiGet('/api/v1/account/me')

    const dialog = useErrorDialogStore.getState()
    expect(dialog.isOpen).toBe(true)
    expect(dialog.titleKey).toBe('common:tokenExpired')
    expect(dialog.messageKey).toBe('common:tokenExpiredDetail')
  })

  it('401 応答時は認証情報を破棄しログアウト状態へ遷移する', async () => {
    server.use(http.get(ME_PATH, () => new HttpResponse(null, { status: 401 })))

    await apiGet('/api/v1/account/me')

    const auth = useAuthStore.getState()
    expect(auth.idToken).toBe(null)
    expect(auth.uid).toBe(null)
  })

  it('200 応答時はエラーダイアログを開かず認証情報を保持し本文を返す', async () => {
    server.use(http.get(ME_PATH, () => HttpResponse.json({ playerId: 'p1' })))

    const res = await apiGet<{ playerId: string }>('/api/v1/account/me')

    expect(res.ok).toBe(true)
    expect(res.data).toEqual({ playerId: 'p1' })
    expect(useErrorDialogStore.getState().isOpen).toBe(false)
    expect(useAuthStore.getState().idToken).toBe('valid-token')
  })
})
