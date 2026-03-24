const ASSET_BASE = import.meta.env.VITE_ASSET_BASE_URL ?? ''

/** アセットパスにベースURLを付与して完全なURLを返す */
export function assetUrl(path: string): string {
  return `${ASSET_BASE}${path}`
}
