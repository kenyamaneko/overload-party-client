const CDN_BASE = import.meta.env.VITE_CARD_CDN_BASE ?? 'https://cdn.example.com'

/** カード番号からイラスト画像 URL を返す */
export function getCardImageUrl(cardNo: number): string {
  return `${CDN_BASE}/cards/${String(cardNo).padStart(3, '0')}.webp`
}

/** スタンプ番号からスタンプ画像 URL を返す */
export function getStampImageUrl(stampNo: number): string {
  return `${CDN_BASE}/stamps/${String(stampNo).padStart(3, '0')}.webp`
}
