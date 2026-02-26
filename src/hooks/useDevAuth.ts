import { useEffect } from 'react'
import { restoreDevAuth } from '@/lib/auth'

/**
 * マウント時に localStorage から dev auth を復元するフック。
 * App ルートで useAuthListener の代わりに使用する。
 */
export function useDevAuth() {
  useEffect(() => {
    restoreDevAuth()
  }, [])
}
