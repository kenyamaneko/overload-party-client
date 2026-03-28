import { assetUrl } from './assetUrl'

// TODO: アセットファイルのリネーム後に artNo を URL に反映する
//       (例: `/cards/${cardId}_${artNo}.webp`)
/** カードID + artNo からイラスト画像 URL を返す */
export function getCardImageUrl(cardId: string, _artNo: number = 0): string {
  return assetUrl(`/cards/${cardId}.webp`)
}

/** スタンプ番号からスタンプ画像 URL を返す */
export function getStampImageUrl(stampNo: number): string {
  return assetUrl(`/stamps/${String(stampNo).padStart(3, '0')}.webp`)
}
