import { useState, useEffect } from 'react'
import {
  fetchManifest,
  getStoredManifest,
  storeManifest,
  diffAssets,
  downloadAssets,
  type AssetSyncProgress,
} from '@/lib/assets/assetManifest'

/** AssetSyncStatus はアセット同期の進行状態型です */
export type AssetSyncStatus = 'checking' | 'downloading' | 'ready' | 'error'

/** useAssetSync はアセットの同期処理を管理するフックです */
export function useAssetSync() {
  const [status, setStatus] = useState<AssetSyncStatus>('checking')
  const [progress, setProgress] = useState<AssetSyncProgress>({ current: 0, total: 0 })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function sync() {
      try {
        const latest = await fetchManifest()
        if (cancelled) return

        const stored = getStoredManifest()
        const diff = diffAssets(stored, latest)

        if (diff.length === 0) {
          setStatus('ready')
          return
        }

        setStatus('downloading')
        setProgress({ current: 0, total: diff.length })

        const result = await downloadAssets(diff, (p) => {
          if (!cancelled) setProgress(p)
        })

        if (cancelled) return

        if (result.errorCount > 0) {
          // 失敗を含むマニフェストを同期済みとして記録すると、次回以降の差分に
          // 現れず欠落が恒久化するため、全件成功したときだけ記録する。
          console.error(`[AssetSync] ${result.errorCount}/${result.totalCount} assets failed to download`)
          setError(`${result.errorCount}件のアセットのダウンロードに失敗しました`)
          setStatus('error')
          return
        }

        storeManifest(latest)
        setStatus('ready')
      } catch (e) {
        if (cancelled) return
        console.error('[AssetSync] Failed:', e)
        setError(e instanceof Error ? e.message : 'Unknown error')
        setStatus('error')
      }
    }

    sync()
    return () => { cancelled = true }
  }, [])

  return { status, progress, error }
}
