export type { CardType } from '@kenyamaneko/overload-party-gamedata/game-design'

export type {
  CardDefinition,
  CardStats,
  ComputeStats,
  DataStats,
} from '@kenyamaneko/overload-party-gamedata/models'

export type {
  PlayerCardWithDef,
  DeckCardEntry,
  DeckCard,
  DeckCreateRequest,
  DeckUpdateRequest,
} from '@kenyamaneko/overload-party-api/models'

import type { Deck as _Deck } from '@kenyamaneko/overload-party-api/models'

// Deck: client 拡張フィールド card_ids を追加
export interface Deck extends _Deck {
  /** Client-side derived field: card IDs expanded from deck_cards */
  card_ids?: string[]
}
