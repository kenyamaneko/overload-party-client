import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

export interface SettingsState {
  bgmVolume: number
  seVolume: number
  language: 'ja' | 'en'
  notifications: boolean

  setBgmVolume: (v: number) => void
  setSeVolume: (v: number) => void
  setLanguage: (lang: 'ja' | 'en') => void
  setNotifications: (enabled: boolean) => void
}

export const useSettingsStore = create<SettingsState>()(
  devtools(
    persist(
      (set) => ({
        bgmVolume: 0.7,
        seVolume: 0.8,
        language: 'ja',
        notifications: true,

        setBgmVolume: (v) => set({ bgmVolume: v }, undefined, 'settings/bgmVolume'),
        setSeVolume: (v) => set({ seVolume: v }, undefined, 'settings/seVolume'),
        setLanguage: (lang) => set({ language: lang }, undefined, 'settings/language'),
        setNotifications: (enabled) => set({ notifications: enabled }, undefined, 'settings/notifications'),
      }),
      { name: 'op-settings' },
    ),
    { name: 'SettingsStore' },
  ),
)
