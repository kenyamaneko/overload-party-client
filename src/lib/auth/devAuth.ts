import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

const STORAGE_KEY = 'op_dev_auth'

interface DevAuthData {
  uid: string
  displayName: string
  token: string
}

/** devLogin は開発環境用のログイン処理を行います */
export function devLogin(displayName: string): void {
  const uid = `dev-${Date.now()}`
  const token = `dev-token-${uid}`
  const data: DevAuthData = { uid, displayName, token }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  useAuthStore.getState().setUser(uid, token, displayName)
  useSettingsStore.getState().fetchSettings()
}

/** devLogout は開発環境用のログアウト処理を行います */
export function devLogout(): void {
  localStorage.removeItem(STORAGE_KEY)
  useAuthStore.getState().clearUser()
}

/** restoreDevAuth は localStorage から開発認証情報を復元します */
export function restoreDevAuth(): boolean {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return false
  try {
    const data = JSON.parse(raw) as DevAuthData
    useAuthStore.getState().setUser(data.uid, data.token, data.displayName)
    useSettingsStore.getState().fetchSettings()
    return true
  } catch (e) {
    console.error('[DevAuth] Failed to restore session:', e)
    localStorage.removeItem(STORAGE_KEY)
    return false
  }
}
