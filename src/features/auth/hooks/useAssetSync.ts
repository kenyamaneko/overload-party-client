import { useState, useEffect } from 'react'
import {
  fetchManifest,
  getStoredManifest,
  storeManifest,
  diffAssets,
  downloadAssets,
  type AssetSyncProgress,
} from '@/lib/assets/assetManifest'

export type AssetSyncStatus = 'checking' | 'downloading' | 'ready' | 'error'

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
          console.error(`[AssetSync] ${result.errorCount}/${result.totalCount} assets failed to download`)
          setError(`${result.errorCount}件のアセットのダウンロードに失敗しました`)
          storeManifest(latest)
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
