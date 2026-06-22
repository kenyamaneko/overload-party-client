/** client 固有派生型を置く。
 *
 * 各サービスの公開型は `@kenyamaneko/overload-party-api-card` を消費側で
 * 直接 import する (中間 re-export は置かない)。本ファイルに残るのは
 * api-card に存在しない client 派生型 (CardStats union / faction を絞った Deck 等) のみ。 */

import type {
  ComputeStats,
  DataStats,
  Deck as ApiDeck,
  DeckCreateRequest as ApiDeckCreateRequest,
  DeckUpdateRequest as ApiDeckUpdateRequest,
} from '@kenyamaneko/overload-party-api-card'
import type { CardType, FactionId, Restriction } from '@kenyamaneko/overload-party-game-design-constants'

/** CardStats は Compute / Data いずれかの実装スタッツ。openapi の `stats` は
 * additionalProperties オブジェクトとして公開されるため、client 側で union
 * を組み直して型安全に扱う。 */
export type CardStats = ComputeStats | DataStats

/** PlayerCardWithDef はカード定義フィールドを付与した所持カードの API レスポンス型です */
export interface PlayerCardWithDef {
  card_id: string
  art_no: number
  count: number
  card_name: string
  resource_label: string
  faction: FactionId | 'Neutral'
  card_type: CardType
  deploy_turns: number
  resizable: boolean
  elastic: boolean
  stats: CardStats
  effect_text?: string
  restriction: Restriction
}

/** Deck は api-card の Deck に、宣言陣営の絞り込みと派生フィールド card_ids を
 * 加えた client 拡張。wire 上 faction は裸 string だが、デッキは必ず選択可能
 * 陣営を宣言する (サーバが検証) ため FactionId に絞る。 */
export type Deck = Omit<ApiDeck, 'faction'> & {
  faction: FactionId
  /** クライアント側派生フィールド: deck_cards から展開した card ID 配列 */
  card_ids?: string[]
}

/** DeckCreateRequest は POST /decks のリクエストボディ。faction を FactionId に絞る。 */
export type DeckCreateRequest = Omit<ApiDeckCreateRequest, 'faction'> & {
  faction: FactionId
}

/** DeckUpdateRequest は PUT /decks/:id のリクエストボディ。faction を FactionId に絞る。 */
export type DeckUpdateRequest = Omit<ApiDeckUpdateRequest, 'faction'> & {
  faction: FactionId
}
