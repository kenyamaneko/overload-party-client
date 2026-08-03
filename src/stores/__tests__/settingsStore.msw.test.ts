import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useSettingsStore } from '@/stores/settingsStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'

const SETTINGS_PATH = '*/api/v1/account/me/settings'

describe('設定取得の本文欠落', () => {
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

  it('設定の取得が 200 で本文なしのとき、ストアは初期値のままで読み込み失敗が通知される', async () => {
    server.use(http.get(SETTINGS_PATH, () => HttpResponse.json(null)))

    await useSettingsStore.getState().fetchSettings()

    const state = useSettingsStore.getState()
    expect(state.isLoaded).toBe(false)
    expect(state.bgmVolume).toBe(0.5)
    expect(state.seVolume).toBe(0.5)
    expect(state.language).toBe('ja')
    expect(state.isNotificationsEnabled).toBe(true)
    expect(useErrorDialogStore.getState().messageKey).toBe('common:loadFailedDetail')
  })
})
