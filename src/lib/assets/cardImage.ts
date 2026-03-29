import { assetUrl } from './assetUrl'

/** カードID + artNo からイラスト画像 URL を返す */
export function getCardImageUrl(cardId: string, artNo: number = 0): string {
  return assetUrl(`/cards/${cardId}_${artNo}.webp`)
}

/** スタンプ番号からスタンプ画像 URL を返す */
export function getStampImageUrl(stampNo: number): string {
  return assetUrl(`/stamps/${String(stampNo).padStart(3, '0')}.webp`)
}
