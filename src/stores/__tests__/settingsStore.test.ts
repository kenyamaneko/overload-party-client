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
import { useErrorDialogStore } from '@/stores/errorDialogStore'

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

  it('初期状態は BGM 音量 0.5・効果音音量 0.5・言語 ja・通知有効・未読み込み', () => {
    const state = useSettingsStore.getState()
    expect(state.bgmVolume).toBe(0.5)
    expect(state.seVolume).toBe(0.5)
    expect(state.language).toBe('ja')
    expect(state.isNotificationsEnabled).toBe(true)
    expect(state.isLoaded).toBe(false)
  })

  it('設定の取得に成功すると、サーバー設定を反映し、音量を 0〜100 から 0〜1 に変換する', async () => {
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

  it('設定の取得に失敗すると、読み込み済みにならない', async () => {
    mockGetSettings.mockResolvedValue({ ok: false, error: 'network error', status: 0 })

    await useSettingsStore.getState().fetchSettings()

    expect(useSettingsStore.getState().isLoaded).toBe(false)
  })

  it('サーバ設定の言語が ja のとき、表示言語は ja になる', async () => {
    mockGetSettings.mockResolvedValue({
      ok: true,
      data: { ...serverDefaults, language: 'ja' },
      status: 200,
    })

    await useSettingsStore.getState().fetchSettings()

    expect(useSettingsStore.getState().language).toBe('ja')
    expect(useSettingsStore.getState().isLoaded).toBe(true)
  })

  describe('設定のサーバ保存失敗', () => {
    beforeEach(() => {
      useErrorDialogStore.getState().clearError()
    })

    it('サーバ保存が 500 で失敗すると、保存失敗ダイアログが開きローカル値は変更後のまま残る', async () => {
      mockUpdateSettings.mockResolvedValue({ ok: false, error: 'Internal Server Error', status: 500 })

      useSettingsStore.getState().setBgmVolume(0.9)
      await vi.waitFor(() => {
        expect(useErrorDialogStore.getState().isOpen).toBe(true)
      })

      expect(useErrorDialogStore.getState().messageKey).toBe('settings:saveFailed')
      expect(useSettingsStore.getState().bgmVolume).toBe(0.9)
    })

    it('サーバ保存が通信断で失敗すると、保存失敗ダイアログが開きローカル値は変更後のまま残る', async () => {
      mockUpdateSettings.mockRejectedValue(new Error('network error'))

      useSettingsStore.getState().setBgmVolume(0.9)
      await vi.waitFor(() => {
        expect(useErrorDialogStore.getState().isOpen).toBe(true)
      })

      expect(useErrorDialogStore.getState().messageKey).toBe('settings:saveFailed')
      expect(useSettingsStore.getState().bgmVolume).toBe(0.9)
    })
  })

  it('BGM 音量を変更すると、ストアを更新し bgm_volume をサーバーに保存する', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setBgmVolume(0.75)

    expect(useSettingsStore.getState().bgmVolume).toBe(0.75)
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ bgm_volume: 75 }),
    )
  })

  it('言語を変更すると、ストアを更新し language をサーバーに保存する', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setLanguage('en')

    expect(useSettingsStore.getState().language).toBe('en')
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ language: 'en' }),
    )
  })

  it('通知設定を変更すると、ストアを更新し push_enabled をサーバーに保存する', () => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState().setNotifications(false)

    expect(useSettingsStore.getState().isNotificationsEnabled).toBe(false)
    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ push_enabled: false }),
    )
  })

  it.each<[string, number, string, number, 'setBgmVolume' | 'setSeVolume']>([
    ['効果音音量', 0.05, 'se_volume', 5, 'setSeVolume'],
    ['BGM 音量', 1.0, 'bgm_volume', 100, 'setBgmVolume'],
  ])('%sを %s に設定すると、%s が %s としてサーバーに保存される', (_label, client, field, server, method) => {
    mockUpdateSettings.mockResolvedValue({ ok: true, data: null, status: 200 })

    useSettingsStore.getState()[method](client)

    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ [field]: server }),
    )
  })
})
