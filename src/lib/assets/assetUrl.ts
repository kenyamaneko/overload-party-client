const ASSET_BASE = import.meta.env.DEV
  ? ''
  : import.meta.env.VITE_ASSET_BASE_URL

if (!import.meta.env.DEV && !ASSET_BASE) {
  throw new Error('VITE_ASSET_BASE_URL is not configured')
}

/** アセットパスにベースURLを付与して完全なURLを返す */
export function assetUrl(path: string): string {
  return `${ASSET_BASE}${path}`
}
