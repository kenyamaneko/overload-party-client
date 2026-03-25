import { assetUrl } from './assetUrl'

const MANIFEST_STORAGE_KEY = 'op_asset_manifest'
const CACHE_NAME = 'op-assets-v1'

export interface AssetManifest {
  version: string
  assets: Record<string, string> // path → hash
}

export type AssetSyncProgress = {
  current: number
  total: number
}

export type AssetSyncResult = {
  totalCount: number
  errorCount: number
}

/** Firebase Hosting から manifest.json を取得 */
export async function fetchManifest(): Promise<AssetManifest> {
  const url = assetUrl('/manifest.json')
  const res = await fetch(url, { cache: 'no-cache' })
  if (!res.ok) {
    throw new Error(`Failed to fetch manifest: ${res.status}`)
  }
  return res.json()
}

/** 前回保存したマニフェストを localStorage から取得 */
export function getStoredManifest(): AssetManifest | null {
  const raw = localStorage.getItem(MANIFEST_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch (e) {
    console.error('[AssetSync] Failed to parse stored manifest:', e)
    return null
  }
}

/** マニフェストを localStorage に保存 */
export function storeManifest(manifest: AssetManifest): void {
  localStorage.setItem(MANIFEST_STORAGE_KEY, JSON.stringify(manifest))
}

/** 新旧マニフェストを比較し、DL が必要なアセットパス一覧を返す */
export function diffAssets(
  current: AssetManifest | null,
  latest: AssetManifest,
): string[] {
  const currentAssets = current?.assets ?? {}
  return Object.entries(latest.assets)
    .filter(([path, hash]) => currentAssets[path] !== hash)
    .map(([path]) => path)
}

/** 差分アセットをDLし Cache API に保存 */
export async function downloadAssets(
  paths: string[],
  onProgress?: (progress: AssetSyncProgress) => void,
): Promise<AssetSyncResult> {
  if (paths.length === 0) return { totalCount: 0, errorCount: 0 }

  const cache = await caches.open(CACHE_NAME)
  let completed = 0
  let errorCount = 0

  // 並列DL（最大同時接続数を制限）
  const concurrency = 6
  const queue = [...paths]

  async function worker() {
    while (queue.length > 0) {
      const path = queue.shift()!
      const url = assetUrl(path)
      try {
        const res = await fetch(url)
        if (res.ok) {
          await cache.put(url, res)
        } else {
          console.error(`[AssetSync] Failed to download ${path}: HTTP ${res.status}`)
          errorCount++
        }
      } catch (e) {
        console.error(`[AssetSync] Failed to download ${path}:`, e)
        errorCount++
      }
      completed++
      onProgress?.({ current: completed, total: paths.length })
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, paths.length) }, () => worker())
  await Promise.all(workers)

  return { totalCount: paths.length, errorCount }
}
