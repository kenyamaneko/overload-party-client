import type { FactionId, Restriction } from '../generated/constants'

export type CardType = 'resource' | 'support' | 'action'
export type Scalability = 'scalable' | 'non_scalable' | 'none'

export interface CardStats {
  throughput: number
  availability: number
  maintenance_cost: number
  deploy_cost: number
  sla_penalty: number
}

export interface CardDefinition {
  card_no: number
  card_name: string
  faction: FactionId | 'neutral'
  card_type: CardType
  scalability: Scalability
  stats: CardStats
  effect_text: string
  effect_id: string
  restriction: Restriction
  is_active: boolean
}

export interface OwnedCard {
  card_no: number
  count: number
}

export interface Deck {
  player_id: string
  deck_id: string
  deck_name: string
  is_valid: boolean
  playmat_no?: number | null
  sleeve_no?: number | null
  created_at: string
  updated_at: string
  /** Client-side enriched field: card numbers in this deck (not part of server Deck response) */
  card_nos?: number[]
}

export interface DeckCreateRequest {
  deck_name: string
  card_ids: string[]
  playmat_no?: number | null
  sleeve_no?: number | null
}

export interface DeckUpdateRequest {
  deck_name: string
  card_ids: string[]
  playmat_no?: number | null
  sleeve_no?: number | null
}
