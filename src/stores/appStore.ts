import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export type AppScreen =
  | 'splash'
  | 'maintenance'
  | 'force_update'
  | 'connection_error'
  | 'title'
  | 'signup'
  | 'password_reset'
  | 'navigation_story'
  | 'home'

export interface AppState {
  screen: AppScreen
  maintenanceMessage: string | null
  maintenanceEndTime: string | null
  storeUrl: string | null
  hasCompletedOnboarding: boolean

  setScreen: (screen: AppScreen) => void
  setMaintenance: (message: string, endTime: string | null) => void
  setForceUpdate: (storeUrl: string) => void
  setOnboardingComplete: () => void
}

const ONBOARDING_KEY = 'op_onboarding_complete'

const readOnboardingFlag = () => localStorage.getItem(ONBOARDING_KEY) === 'true'
const writeOnboardingFlag = () => localStorage.setItem(ONBOARDING_KEY, 'true')

/** useAppStore はアプリ画面状態とオンボーディング完了フラグを管理するストアです */
export const useAppStore = create<AppState>()(
  devtools(
    (set) => ({
      screen: 'splash',
      maintenanceMessage: null,
      maintenanceEndTime: null,
      storeUrl: null,
      hasCompletedOnboarding: readOnboardingFlag(),

      setScreen: (screen) =>
        set({ screen }, undefined, 'app/setScreen'),

      setMaintenance: (message, endTime) =>
        set(
          { maintenanceMessage: message, maintenanceEndTime: endTime, screen: 'maintenance' },
          undefined,
          'app/setMaintenance',
        ),

      setForceUpdate: (storeUrl) =>
        set({ storeUrl, screen: 'force_update' }, undefined, 'app/setForceUpdate'),

      setOnboardingComplete: () => {
        writeOnboardingFlag()
        set(
          { hasCompletedOnboarding: true, screen: 'home' },
          undefined,
          'app/onboardingComplete',
        )
      },
    }),
    { name: 'AppStore' },
  ),
)
