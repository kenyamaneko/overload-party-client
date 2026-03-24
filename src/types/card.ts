import type { FactionId, Restriction, CardType } from '@kenyamaneko/overload-party-gamedata/constants'
export type { CardType }

export interface CardStats {
  throughput: number
  availability: number
  maintenance_cost: number
  deploy_turn: number
  sla_penalty: number
}

export interface CardDefinition {
  card_id: string
  card_name: string
  resource_label: string
  faction: FactionId | 'Neutral'
  card_type: CardType
  resizable: boolean
  elastic: boolean
  stats: CardStats
  effect_text: string
  effect_id: string
  restriction: Restriction
  is_active: boolean
}

export interface OwnedCard {
  card_id: string
  illustration_variant: number
  count: number
  card_name: string
  resource_label: string
  faction: FactionId | 'Neutral'
  card_type: CardType
  resizable: boolean
  elastic: boolean
  stats: CardStats
  effect_text?: string
  restriction: Restriction
}

export interface DeckCardEntry {
  card_id: string
  illustration_variant: number
  count: number
}

/** DeckCard as returned by GET /player/decks/{id} (matches server model.DeckCard). */
export interface DeckCard {
  player_id: string
  deck_id: number
  card_id: string
  illustration_variant: number
  count: number
}

export interface Deck {
  player_id: string
  deck_id: number
  deck_name: string
  is_valid: boolean
  playmat_no?: number | null
  sleeve_no?: number | null
  created_at: string
  updated_at: string
  /** Server-returned deck card entries */
  card_entries?: DeckCardEntry[]
  /** Client-side derived field: card IDs expanded from card_entries */
  card_ids?: string[]
}

export interface DeckCreateRequest {
  deck_name: string
  cards: DeckCardEntry[]
  playmat_no?: number | null
  sleeve_no?: number | null
}

export interface DeckUpdateRequest {
  deck_name: string
  cards: DeckCardEntry[]
  playmat_no?: number | null
  sleeve_no?: number | null
}
