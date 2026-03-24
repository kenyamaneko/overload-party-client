import { assetUrl } from './assetUrl'

/** カードIDからイラスト画像 URL を返す */
export function getCardImageUrl(cardId: string): string {
  return assetUrl(`/cards/${cardId}.webp`)
}

/** スタンプ番号からスタンプ画像 URL を返す */
export function getStampImageUrl(stampNo: number): string {
  return assetUrl(`/stamps/${String(stampNo).padStart(3, '0')}.webp`)
}
