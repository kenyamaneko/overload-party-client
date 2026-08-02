import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { api } from '@/lib/api/endpoints'
import type { UserSettings } from '@/types/settings'
import { showErrorDialog } from '@/stores/errorDialogStore'

/**
 * toClientScale はサーバースケール (0-100) をクライアントスケール (0-1) に変換します
 * @param v サーバースケールの値
 * @returns クライアントスケールの値
 */
function toClientScale(v: number): number {
  return v / 100
}

/**
 * toServerScale はクライアントスケール (0-1) をサーバースケール (0-100) に変換します
 * @param v クライアントスケールの値
 * @returns サーバースケールの値
 */
function toServerScale(v: number): number {
  return Math.round(v * 100)
}

export interface SettingsState {
  bgmVolume: number
  seVolume: number
  language: 'ja' | 'en'
  isNotificationsEnabled: boolean
  /** サーバーから設定を取得済みかどうか */
  isLoaded: boolean

  /** サーバーから設定を取得してストアに反映する */
  fetchSettings: () => Promise<void>
  setBgmVolume: (v: number) => void
  setSeVolume: (v: number) => void
  setLanguage: (lang: 'ja' | 'en') => void
  setNotifications: (enabled: boolean) => void
}

function saveToServer(state: SettingsState): void {
  if (!state.isLoaded) {
    // 未取得の項目まで初期値でサーバーに送るとサーバー側の設定を壊すため、
    // 取得できていないうちは保存せず失敗として通知する。
    console.error('[Settings] Cannot save settings before they are fetched')
    showErrorDialog('common:error', 'settings:saveFailed')
    return
  }
  api.updateSettings({
    language: state.language,
    bgm_volume: toServerScale(state.bgmVolume),
    se_volume: toServerScale(state.seVolume),
    push_enabled: state.isNotificationsEnabled,
  }).then((res) => {
    if (!res.ok) {
      console.error('[Settings] Failed to save settings to server:', res.error)
      showErrorDialog('common:error', 'settings:saveFailed')
    }
  }).catch((e) => {
    console.error('[Settings] Failed to save settings to server:', e)
    showErrorDialog('common:error', 'settings:saveFailed')
  })
}

function applyServerSettings(s: UserSettings): Partial<SettingsState> {
  return {
    language: (s.language === 'en' ? 'en' : 'ja') as 'ja' | 'en',
    bgmVolume: toClientScale(s.bgm_volume),
    seVolume: toClientScale(s.se_volume),
    isNotificationsEnabled: s.push_enabled,
    isLoaded: true,
  }
}

/** useSettingsStore はユーザー設定を管理し、変更をサーバーに同期するストアです */
export const useSettingsStore = create<SettingsState>()(
  devtools(
    (set, get) => ({
      // 初期値はサーバーのデフォルトと一致させる（fetch 前の一瞬だけ使われる）
      bgmVolume: 0.5,
      seVolume: 0.5,
      language: 'ja',
      isNotificationsEnabled: true,
      isLoaded: false,

      fetchSettings: async () => {
        const res = await api.getSettings()
        if (res.ok && res.data) {
          set(applyServerSettings(res.data), undefined, 'settings/fetched')
        } else {
          console.error('[Settings] Failed to fetch settings from server:', res.error)
          showErrorDialog('common:loadFailed', 'common:loadFailedDetail')
        }
      },

      setBgmVolume: (v) => {
        set({ bgmVolume: v }, undefined, 'settings/bgmVolume')
        saveToServer({ ...get(), bgmVolume: v })
      },
      setSeVolume: (v) => {
        set({ seVolume: v }, undefined, 'settings/seVolume')
        saveToServer({ ...get(), seVolume: v })
      },
      setLanguage: (lang) => {
        set({ language: lang }, undefined, 'settings/language')
        saveToServer({ ...get(), language: lang })
      },
      setNotifications: (enabled) => {
        set({ isNotificationsEnabled: enabled }, undefined, 'settings/notifications')
        saveToServer({ ...get(), isNotificationsEnabled: enabled })
      },
    }),
    { name: 'SettingsStore' },
  ),
)
