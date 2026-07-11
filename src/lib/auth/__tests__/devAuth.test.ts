import { describe, it, expect, beforeEach, vi } from 'vitest'
import { devLogin, devLogout, restoreDevAuth } from '@/lib/auth/devAuth'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

// devLogin/restoreDevAuth がネットワークアクセスしないよう設定 API をモック
vi.mock('@/lib/api/endpoints', () => ({
  api: {
    getSettings: vi.fn().mockResolvedValue({ ok: true, data: null, status: 200 }),
    updateSettings: vi.fn().mockResolvedValue({ ok: true, data: null, status: 200 }),
  },
}))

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
  })

  describe('devLogin', () => {
    it('ログインすると表示名・uid・idToken が authStore に設定され op_dev_auth が localStorage に保存される', () => {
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

    it('ログイン時に設定取得 (fetchSettings) が呼ばれる', () => {
      const spy = vi.spyOn(useSettingsStore.getState(), 'fetchSettings')
      devLogin('TestUser')
      expect(spy).toHaveBeenCalled()
      spy.mockRestore()
    })
  })

  describe('devLogout', () => {
    it('ログアウトすると authStore の uid・displayName がクリアされ op_dev_auth が localStorage から削除される', () => {
      devLogin('TestUser')
      devLogout()

      const auth = useAuthStore.getState()
      expect(auth.uid).toBeNull()
      expect(auth.displayName).toBeNull()
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('op_dev_auth')
    })
  })

  describe('restoreDevAuth', () => {
    it('localStorage に認証情報が保存済みのとき、復元すると true を返し uid と表示名が復元される', () => {
      devLogin('RestoredUser')
      // ストアをクリアしつつ localStorage は維持
      useAuthStore.getState().clearUser()
      expect(useAuthStore.getState().uid).toBeNull()

      const restored = restoreDevAuth()
      expect(restored).toBe(true)
      expect(useAuthStore.getState().uid).not.toBeNull()
      expect(useAuthStore.getState().displayName).toBe('RestoredUser')
    })

    it('localStorage に認証情報が無いとき、復元すると false を返し uid は null のまま', () => {
      const restored = restoreDevAuth()
      expect(restored).toBe(false)
      expect(useAuthStore.getState().uid).toBeNull()
    })

    it('localStorage のデータが壊れた JSON のとき、復元すると false を返し op_dev_auth を削除する', () => {
      localStorageMock.setItem('op_dev_auth', 'not-valid-json{')
      // 破損データを返すよう getItem を再モック
      localStorageMock.getItem.mockReturnValueOnce('not-valid-json{')

      const restored = restoreDevAuth()
      expect(restored).toBe(false)
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('op_dev_auth')
    })
  })
})
