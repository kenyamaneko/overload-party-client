import { useEffect } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/stores/appStore'

/**
 * スプラッシュ画面でヘルスチェック・バージョンチェックを実行するフック。
 * どちらかの取得に失敗した場合は接続エラー画面へ遷移する。
 */
export function useSplashCheck() {
  const setScreen = useAppStore((s) => s.setScreen)
  const setMaintenance = useAppStore((s) => s.setMaintenance)
  const setForceUpdate = useAppStore((s) => s.setForceUpdate)

  useEffect(() => {
    let cancelled = false

    async function runChecks() {
      const minDelay = new Promise((r) => setTimeout(r, 1500))

      const [healthRes, versionRes] = await Promise.all([
        api.health(),
        api.version(),
        minDelay,
      ])

      if (cancelled) return

      // どちらかが取れないとメンテナンス中か強制更新対象かを判定できず、
      // そのまま進めると強制更新が素通りするため、接続エラーとして止める。
      if (!healthRes.ok || !versionRes.ok) {
        console.error('[SplashCheck] startup check failed:', healthRes.error, versionRes.error)
        setScreen('connection_error')
        return
      }

      if (healthRes.data?.status === 'maintenance') {
        setMaintenance(
          healthRes.data.message ?? 'Under maintenance',
          healthRes.data.estimatedEndTime ?? null,
        )
        return
      }

      if (versionRes.data?.forceUpdate) {
        setForceUpdate(versionRes.data.storeUrl ?? '')
        return
      }

      setScreen('title')
    }

    runChecks()
    return () => { cancelled = true }
  }, [setScreen, setMaintenance, setForceUpdate])
}
