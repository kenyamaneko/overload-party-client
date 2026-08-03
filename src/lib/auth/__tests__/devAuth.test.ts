import { describe, it, expect, beforeEach, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { devLogin, devLogout, restoreDevAuth } from '@/lib/auth/devAuth'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'
import type { UserSettings } from '@/types/settings'

const SETTINGS_PATH = '*/api/v1/account/me/settings'

const serverSettings: UserSettings = {
  player_id: 'p1',
  language: 'ja',
  bgm_volume: 50,
  se_volume: 50,
  push_enabled: true,
  updated_at: '2026-01-01T00:00:00Z',
}

// localStorage のモック
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
  }
})()

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock })

describe('ローカル開発モードの認証', () => {
  beforeEach(() => {
    localStorageMock.clear()
    useAuthStore.getState().clearUser()
    // devLogin/restoreDevAuth が呼ぶ fetchSettings がネットワークアクセスできるようにする
    server.use(http.get(SETTINGS_PATH, () => HttpResponse.json(serverSettings)))
  })

  describe('ログイン', () => {
    it('ログインすると、表示名・利用者 ID・認証トークンが認証状態に設定され op_dev_auth として保存される', () => {
      devLogin('TestUser')

      const auth = useAuthStore.getState()
      expect(auth.displayName).toBe('TestUser')
      expect(auth.uid).toContain('dev-')
      expect(auth.idToken).toContain('dev-token-')
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'op_dev_auth',
        expect.any(String),
      )
    })

    it('ログインすると、設定の取得が行われる', () => {
      const spy = vi.spyOn(useSettingsStore.getState(), 'fetchSettings')
      devLogin('TestUser')
      expect(spy).toHaveBeenCalled()
      spy.mockRestore()
    })
  })

  describe('ログアウト', () => {
    it('ログアウトすると、認証状態の利用者 ID と表示名がクリアされ op_dev_auth が削除される', () => {
      devLogin('TestUser')
      devLogout()

      const auth = useAuthStore.getState()
      expect(auth.uid).toBeNull()
      expect(auth.displayName).toBeNull()
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('op_dev_auth')
    })
  })

  describe('認証情報の復元', () => {
    it('認証情報が保存済みのとき、復元に成功し利用者 ID と表示名が復元される', () => {
      devLogin('RestoredUser')
      // ストアをクリアしつつ localStorage は維持
      useAuthStore.getState().clearUser()
      expect(useAuthStore.getState().uid).toBeNull()

      const restored = restoreDevAuth()
      expect(restored).toBe(true)
      expect(useAuthStore.getState().uid).not.toBeNull()
      expect(useAuthStore.getState().displayName).toBe('RestoredUser')
    })

    it('認証情報が保存されていないとき、復元されず利用者 ID は未設定のまま', () => {
      const restored = restoreDevAuth()
      expect(restored).toBe(false)
      expect(useAuthStore.getState().uid).toBeNull()
    })

    it('保存データが壊れた JSON のとき、復元されず op_dev_auth を削除する', () => {
      localStorageMock.setItem('op_dev_auth', 'not-valid-json{')
      // 破損データを返すよう getItem を再モック
      localStorageMock.getItem.mockReturnValueOnce('not-valid-json{')

      const restored = restoreDevAuth()
      expect(restored).toBe(false)
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('op_dev_auth')
    })
  })
})
