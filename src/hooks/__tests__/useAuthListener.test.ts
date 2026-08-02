import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useAuthListener } from '../useAuthListener'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

// Firebase 認証は外部境界のため差し替え、サインイン済みの利用者を通知する
let notifyAuthState: (user: { uid: string; displayName: string | null; getIdToken: () => Promise<string> } | null) => void = () => {}

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: unknown) => void) => {
    notifyAuthState = callback as typeof notifyAuthState
    return () => {}
  },
}))

vi.mock('@/lib/firebase', () => ({ firebaseAuth: {} }))

const SETTINGS_PATH = '*/api/v1/account/me/settings'

const signedInUser = {
  uid: 'test-uid',
  displayName: 'テスト太郎',
  getIdToken: async () => 'test-id-token',
}

describe('サインイン時のユーザー設定の反映', () => {
  beforeEach(() => {
    useAuthStore.getState().clearUser()
    useSettingsStore.setState({
      bgmVolume: 0.5,
      seVolume: 0.5,
      language: 'ja',
      isNotificationsEnabled: true,
      isLoaded: false,
    })
  })

  it('サインインすると、サーバーに保存された設定が反映される', async () => {
    server.use(http.get(SETTINGS_PATH, () => HttpResponse.json({
      player_id: 'p1',
      language: 'en',
      bgm_volume: 70,
      se_volume: 80,
      push_enabled: false,
      updated_at: '2026-01-01T00:00:00Z',
    })))
    renderHook(() => useAuthListener())

    notifyAuthState(signedInUser)

    await waitFor(() => {
      expect(useSettingsStore.getState().isLoaded).toBe(true)
    })
    expect(useSettingsStore.getState().bgmVolume).toBe(0.7)
    expect(useSettingsStore.getState().language).toBe('en')
  })
})
