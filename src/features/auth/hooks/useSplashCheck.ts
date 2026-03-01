import { useEffect } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/stores/appStore'

/**
 * スプラッシュ画面でヘルスチェック・バージョンチェックを実行するフック。
 * サーバ不達時はスキップしてタイトルへ遷移する。
 */
export function useSplashCheck() {
  const setScreen = useAppStore((s) => s.setScreen)
  const setMaintenance = useAppStore((s) => s.setMaintenance)
  const setForceUpdate = useAppStore((s) => s.setForceUpdate)

  useEffect(() => {
    let cancelled = false

    async function runChecks() {
      console.log('[SplashCheck] runChecks started')
      const minDelay = new Promise((r) => setTimeout(r, 1500))

      const [healthRes, versionRes] = await Promise.all([
        api.health(),
        api.version(),
        minDelay,
      ])

      console.log('[SplashCheck] health:', healthRes, 'version:', versionRes)

      if (cancelled) return

      if (healthRes.ok && healthRes.data?.status === 'maintenance') {
        setMaintenance(
          healthRes.data.message ?? 'Under maintenance',
          healthRes.data.estimatedEndTime ?? null,
        )
        return
      }

      if (versionRes.ok && versionRes.data?.forceUpdate) {
        setForceUpdate(versionRes.data.storeUrl ?? '')
        return
      }

      setScreen('title')
    }

    runChecks()
    return () => { cancelled = true }
  }, [setScreen, setMaintenance, setForceUpdate])
}
