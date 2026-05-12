/** client 固有派生型を置く。
 *
 * 各サービスの公開型は `@kenyamaneko/overload-party-api-card` を消費側で
 * 直接 import する (中間 re-export は置かない)。本ファイルに残るのは
 * api-card に存在しない client 派生型 (CardStats union / Deck の card_ids 等) のみ。 */

import type { ComputeStats, DataStats } from '@kenyamaneko/overload-party-api-card'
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

/** DeckCardEntry はデッキ作成/更新リクエスト内のカードエントリです */
export interface DeckCardEntry {
  card_id: string
  art_no: number
  count: number
}

/** DeckCard はデッキ内の単一カードエントリです */
export interface DeckCard {
  player_id: string
  deck_id: number
  card_id: string
  art_no: number
  count: number
}

/** DeckCreateRequest は POST /decks のリクエストボディです */
export interface DeckCreateRequest {
  deck_name: string
  cards: DeckCardEntry[]
  playmat_no?: number
  sleeve_no?: number
}

/** DeckUpdateRequest は PUT /decks/:id のリクエストボディです */
export interface DeckUpdateRequest {
  deck_name: string
  cards: DeckCardEntry[]
  playmat_no?: number
  sleeve_no?: number
}

/** Deck は gateway レスポンス型に client 固有の派生フィールド card_ids を追加した拡張。 */
export interface Deck {
  player_id: string
  deck_id: number
  deck_name: string
  is_valid: boolean
  playmat_no?: number
  sleeve_no?: number
  created_at: string
  updated_at: string
  deck_cards?: DeckCard[]
  /** クライアント側派生フィールド: deck_cards から展開した card ID 配列 */
  card_ids?: string[]
}
