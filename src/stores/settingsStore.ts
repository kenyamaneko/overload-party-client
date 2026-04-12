import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { api } from '@/lib/api/endpoints'
import type { UserSettings } from '@/types/settings'
import { showErrorDialog } from '@/stores/errorDialogStore'

/** サーバーは 0-100、クライアントは 0-1 スケール */
function serverToClient(v: number): number {
  return v / 100
}
function clientToServer(v: number): number {
  return Math.round(v * 100)
}

export interface SettingsState {
  bgmVolume: number
  seVolume: number
  language: 'ja' | 'en'
  notifications: boolean
  /** サーバーから設定を取得済みかどうか */
  loaded: boolean

  /** サーバーから設定を取得してストアに反映する */
  fetchSettings: () => Promise<void>
  setBgmVolume: (v: number) => void
  setSeVolume: (v: number) => void
  setLanguage: (lang: 'ja' | 'en') => void
  setNotifications: (enabled: boolean) => void
}

function saveToServer(state: SettingsState): void {
  api.updateSettings({
    language: state.language,
    bgm_volume: clientToServer(state.bgmVolume),
    se_volume: clientToServer(state.seVolume),
    push_enabled: state.notifications,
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
    bgmVolume: serverToClient(s.bgm_volume),
    seVolume: serverToClient(s.se_volume),
    notifications: s.push_enabled,
    loaded: true,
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
      notifications: true,
      loaded: false,

      fetchSettings: async () => {
        const res = await api.getSettings()
        if (res.ok && res.data) {
          set(applyServerSettings(res.data), undefined, 'settings/fetched')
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
        set({ notifications: enabled }, undefined, 'settings/notifications')
        saveToServer({ ...get(), notifications: enabled })
      },
    }),
    { name: 'SettingsStore' },
  ),
)
