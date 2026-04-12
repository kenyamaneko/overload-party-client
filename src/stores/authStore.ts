import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export interface AuthState {
  uid: string | null
  idToken: string | null
  displayName: string | null
  isLoading: boolean
  isAuthenticated: boolean

  setUser: (uid: string, idToken: string, displayName: string | null) => void
  updateToken: (idToken: string) => void
  clearUser: () => void
  setLoading: (loading: boolean) => void
}

/** useAuthStore は Firebase 認証状態を管理するストアです */
export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      uid: null,
      idToken: null,
      displayName: null,
      isLoading: false,
      isAuthenticated: false,

      setUser: (uid, idToken, displayName) =>
        set(
          { uid, idToken, displayName, isAuthenticated: true, isLoading: false },
          undefined,
          'auth/setUser',
        ),

      updateToken: (idToken) =>
        set({ idToken }, undefined, 'auth/updateToken'),

      clearUser: () =>
        set(
          { uid: null, idToken: null, displayName: null, isAuthenticated: false, isLoading: false },
          undefined,
          'auth/clearUser',
        ),

      setLoading: (loading) =>
        set({ isLoading: loading }, undefined, 'auth/setLoading'),
    }),
    { name: 'AuthStore' },
  ),
)
