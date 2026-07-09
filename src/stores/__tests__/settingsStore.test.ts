import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { UserSettings } from '@/types/settings'

const mockGetSettings = vi.fn()
const mockUpdateSettings = vi.fn()

vi.mock('@/lib/api/endpoints', () => ({
  api: {
    getSettings: (...args: unknown[]) => mockGetSettings(...args),
    updateSettings: (...args: unknown[]) => mockUpdateSettings(...args),
  },
}))

// モック設定後にインポート
import { useSettingsStore } from '@/stores/settingsStore'

const serverDefaults: UserSettings = {
  player_id: 'p1',
  language: 'ja',
  bgm_volume: 50,
  se_volume: 50,
  push_enabled: true,
  updated_at: '2026-01-01T00:00:00Z',
}

describe('設定ストア', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useSettingsStore.setState({
      bgmVolume: 0.5,
      seVolume: 0.5,
      language: 'ja',
      isNotificationsEnabled: true,
      isLoaded: false,
    })
  })

  it('初期状態はサーバー整合の bgmVolume 0.5 / seVolume 0.5 / language ja / isNotificationsEnabled true / isLoaded false', () => {
    const state = useSettingsStore.getState()
    expect(state.bgmVolume).toBe(0.5)
    expect(state.seVolume).toBe(0.5)
    expect(state.language).toBe('ja')
    expect(state.isNotificationsEnabled).toBe(true)
    expect(state.isLoaded).toBe(false)
  })

  it('fetchSettings は成功時にサーバー設定を適用し、音量を server 0-100 から client 0-1 に変換する', async () => {
    const serverSettings: UserSettings = {
      ...serverDefaults,
      language: 'en',
      bgm_volume: 70,
      se_volume: 80,
      push_enabled: false,
    }
    mockGetSettings.mockResolvedValue({ ok: true, data: serverSettings, status: 200 })

    await useSettingsStore.getState().fetchSettings()

    const state = useSettingsStore.getState()
    expect(state.language).toBe('en')
    expect(state.bgmVolume).toBe(0.7)
    expect(state.seVolume).toBe(0.8)
    expect(state.isNotificationsEnabled).toBe(false)
    expect(state.isLoaded).toBe(true)
  })

  it('fetchSettings は API 失敗時にストアを更新しない', async () => {
    mockGetSettings.mockResolvedValue({ ok: false, error: 'network error', status: 0 })

    await useSettingsStore.getState().fetchSettings()

    expect(useSettingsStore.getState().isLoaded).toBe(false)
  })

  it('setBgmVolume はストアを更新し、bgm_volume をサーバーに保存する', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setBgmVolume(0.75)

    expect(useSettingsStore.getState().bgmVolume).toBe(0.75)
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ bgm_volume: 75 }),
    )
  })

  it('setLanguage はストアを更新し、language をサーバーに保存する', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setLanguage('en')

    expect(useSettingsStore.getState().language).toBe('en')
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ language: 'en' }),
    )
  })

  it('setNotifications はストアを更新し、push_enabled をサーバーに保存する', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setNotifications(false)

    expect(useSettingsStore.getState().isNotificationsEnabled).toBe(false)
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ push_enabled: false }),
    )
  })

  it.each([
    { method: 'setSeVolume' as const, field: 'se_volume', client: 0.05, server: 5 },
    { method: 'setBgmVolume' as const, field: 'bgm_volume', client: 1.0, server: 100 },
  ])('$method で client $client を設定すると server では $field が $server になる', ({ method, field, client, server }) => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState()[method](client)

    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ [field]: server }),
    )
  })
})
