import { useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { firebaseAuth } from '@/lib/firebase'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

/**
 * Firebase の認証状態を監視し、Zustand ストアに同期するフック。
 * App.tsx のルートレベルで1回だけ呼ぶ。
 */
export function useAuthListener() {
  useEffect(() => {
    useAuthStore.getState().setLoading(true)

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      if (user) {
        const idToken = await user.getIdToken()
        useAuthStore.getState().setUser(user.uid, idToken, user.displayName)
        await useSettingsStore.getState().fetchSettings()
      } else {
        useAuthStore.getState().clearUser()
      }
    })

    return () => unsubscribe()
  }, [])
}
