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

describe('settingsStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // ストアを初期値にリセット
    useSettingsStore.setState({
      bgmVolume: 0.5,
      seVolume: 0.5,
      language: 'ja',
      isNotificationsEnabled: true,
      isLoaded: false,
    })
  })

  it('should have server-aligned initial values', () => {
    const state = useSettingsStore.getState()
    expect(state.bgmVolume).toBe(0.5)
    expect(state.seVolume).toBe(0.5)
    expect(state.language).toBe('ja')
    expect(state.isNotificationsEnabled).toBe(true)
    expect(state.isLoaded).toBe(false)
  })

  it('fetchSettings should apply server settings with volume conversion', async () => {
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

  it('fetchSettings should not update store on API failure', async () => {
    mockGetSettings.mockResolvedValue({ ok: false, error: 'network error', status: 0 })

    await useSettingsStore.getState().fetchSettings()

    expect(useSettingsStore.getState().isLoaded).toBe(false)
  })

  it('setBgmVolume should update store and save to server', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setBgmVolume(0.75)

    expect(useSettingsStore.getState().bgmVolume).toBe(0.75)
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ bgm_volume: 75 }),
    )
  })

  it('setLanguage should update store and save to server', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setLanguage('en')

    expect(useSettingsStore.getState().language).toBe('en')
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ language: 'en' }),
    )
  })

  it('setNotifications should update store and save to server', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setNotifications(false)

    expect(useSettingsStore.getState().isNotificationsEnabled).toBe(false)
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ push_enabled: false }),
    )
  })

  it('volume conversion: client 0-1 ↔ server 0-100', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    // 0.05 → server 5
    useSettingsStore.getState().setSeVolume(0.05)
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ se_volume: 5 }),
    )

    // 1.0 → server 100
    useSettingsStore.getState().setBgmVolume(1.0)
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ bgm_volume: 100 }),
    )
  })
})
