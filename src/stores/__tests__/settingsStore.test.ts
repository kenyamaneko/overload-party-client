import { describe, it, expect, beforeEach, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useSettingsStore } from '@/stores/settingsStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import type { UserSettings } from '@/types/settings'

const SETTINGS_PATH = '*/api/v1/account/me/settings'

const serverDefaults: UserSettings = {
  player_id: 'p1',
  language: 'ja',
  bgm_volume: 50,
  se_volume: 50,
  push_enabled: true,
  updated_at: '2026-01-01T00:00:00Z',
}

/** 設定変更を保存できる状態にするため、サーバーからの取得を先に成功させる */
async function fetchServerDefaults() {
  server.use(http.get(SETTINGS_PATH, () => HttpResponse.json(serverDefaults)))
  await useSettingsStore.getState().fetchSettings()
}

describe('設定ストア', () => {
  beforeEach(() => {
    useSettingsStore.setState({
      bgmVolume: 0.5,
      seVolume: 0.5,
      language: 'ja',
      isNotificationsEnabled: true,
      isLoaded: false,
    })
    useErrorDialogStore.getState().clearError()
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
    server.use(http.get(SETTINGS_PATH, () => HttpResponse.json(serverSettings)))

    await useSettingsStore.getState().fetchSettings()

    const state = useSettingsStore.getState()
    expect(state.language).toBe('en')
    expect(state.bgmVolume).toBe(0.7)
    expect(state.seVolume).toBe(0.8)
    expect(state.isNotificationsEnabled).toBe(false)
    expect(state.isLoaded).toBe(true)
  })

  it('設定の取得に失敗すると、読み込み済みにならず読み込み失敗が通知される', async () => {
    server.use(http.get(SETTINGS_PATH, () => new HttpResponse(null, { status: 500 })))

    await useSettingsStore.getState().fetchSettings()

    expect(useSettingsStore.getState().isLoaded).toBe(false)
    expect(useErrorDialogStore.getState().messageKey).toBe('common:loadFailedDetail')
  })

  it('設定を取得できていないうちに音量を変えると、サーバーには保存されず保存失敗が通知される', async () => {
    let isSaveRequested = false
    server.use(http.put(SETTINGS_PATH, () => {
      isSaveRequested = true
      return HttpResponse.json(null)
    }))

    useSettingsStore.getState().setBgmVolume(0.9)

    await vi.waitFor(() => {
      expect(useErrorDialogStore.getState().messageKey).toBe('settings:saveFailed')
    })
    expect(isSaveRequested).toBe(false)
  })

  it('取得に失敗した後でも、取得し直せば変更をサーバーに保存できる', async () => {
    server.use(http.get(SETTINGS_PATH, () => new HttpResponse(null, { status: 500 })))
    await useSettingsStore.getState().fetchSettings()
    useErrorDialogStore.getState().clearError()

    await fetchServerDefaults()
    let capturedBody: unknown
    server.use(http.put(SETTINGS_PATH, async ({ request }) => {
      capturedBody = await request.json()
      return HttpResponse.json(null)
    }))

    useSettingsStore.getState().setBgmVolume(0.9)

    await vi.waitFor(() => {
      expect(capturedBody).toEqual(expect.objectContaining({ bgm_volume: 90 }))
    })
    expect(useErrorDialogStore.getState().isOpen).toBe(false)
  })

  it('サーバ設定の言語が ja のとき、表示言語は ja になる', async () => {
    server.use(http.get(SETTINGS_PATH, () => HttpResponse.json({ ...serverDefaults, language: 'ja' })))

    await useSettingsStore.getState().fetchSettings()

    expect(useSettingsStore.getState().language).toBe('ja')
    expect(useSettingsStore.getState().isLoaded).toBe(true)
  })

  describe('設定のサーバ保存失敗', () => {
    beforeEach(async () => {
      await fetchServerDefaults()
      useErrorDialogStore.getState().clearError()
    })

    it('サーバ保存が 500 で失敗すると、保存失敗ダイアログが開きローカル値は変更後のまま残る', async () => {
      server.use(http.put(SETTINGS_PATH, () => new HttpResponse(null, { status: 500 })))

      useSettingsStore.getState().setBgmVolume(0.9)
      await vi.waitFor(() => {
        expect(useErrorDialogStore.getState().isOpen).toBe(true)
      })

      expect(useErrorDialogStore.getState().messageKey).toBe('settings:saveFailed')
      expect(useSettingsStore.getState().bgmVolume).toBe(0.9)
    })

    it('サーバ保存が通信断で失敗すると、保存失敗ダイアログが開きローカル値は変更後のまま残る', async () => {
      server.use(http.put(SETTINGS_PATH, () => HttpResponse.error()))

      useSettingsStore.getState().setBgmVolume(0.9)
      await vi.waitFor(() => {
        expect(useErrorDialogStore.getState().isOpen).toBe(true)
      })

      expect(useErrorDialogStore.getState().messageKey).toBe('settings:saveFailed')
      expect(useSettingsStore.getState().bgmVolume).toBe(0.9)
    })
  })

  it('BGM 音量を変更すると、ストアを更新し bgm_volume をサーバーに保存する', async () => {
    await fetchServerDefaults()
    let capturedBody: unknown
    server.use(http.put(SETTINGS_PATH, async ({ request }) => {
      capturedBody = await request.json()
      return HttpResponse.json(null)
    }))

    useSettingsStore.getState().setBgmVolume(0.75)

    expect(useSettingsStore.getState().bgmVolume).toBe(0.75)
    await vi.waitFor(() => {
      expect(capturedBody).toEqual(expect.objectContaining({ bgm_volume: 75 }))
    })
  })

  it('言語を変更すると、ストアを更新し language をサーバーに保存する', async () => {
    await fetchServerDefaults()
    let capturedBody: unknown
    server.use(http.put(SETTINGS_PATH, async ({ request }) => {
      capturedBody = await request.json()
      return HttpResponse.json(null)
    }))

    useSettingsStore.getState().setLanguage('en')

    expect(useSettingsStore.getState().language).toBe('en')
    await vi.waitFor(() => {
      expect(capturedBody).toEqual(expect.objectContaining({ language: 'en' }))
    })
  })

  it('通知設定を変更すると、ストアを更新し push_enabled をサーバーに保存する', async () => {
    await fetchServerDefaults()
    let capturedBody: unknown
    server.use(http.put(SETTINGS_PATH, async ({ request }) => {
      capturedBody = await request.json()
      return HttpResponse.json(null)
    }))

    useSettingsStore.getState().setNotifications(false)

    expect(useSettingsStore.getState().isNotificationsEnabled).toBe(false)
    await vi.waitFor(() => {
      expect(capturedBody).toEqual(expect.objectContaining({ push_enabled: false }))
    })
  })

  it.each<[string, number, string, number, 'setBgmVolume' | 'setSeVolume']>([
    ['効果音音量', 0.05, 'se_volume', 5, 'setSeVolume'],
    ['BGM 音量', 1.0, 'bgm_volume', 100, 'setBgmVolume'],
  ])('%sを %s に設定すると、%s が %s としてサーバーに保存される', async (_label, client, field, serverValue, method) => {
    await fetchServerDefaults()
    let capturedBody: unknown
    server.use(http.put(SETTINGS_PATH, async ({ request }) => {
      capturedBody = await request.json()
      return HttpResponse.json(null)
    }))

    useSettingsStore.getState()[method](client)

    await vi.waitFor(() => {
      expect(capturedBody).toEqual(expect.objectContaining({ [field]: serverValue }))
    })
  })
})
