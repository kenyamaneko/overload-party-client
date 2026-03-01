// ================================================================
// Game State Types
// Type aliases re-exported from generated constants (data/constants.json)
// ================================================================

export type { GamePhase, Rank, InstanceFamily, EffectDuration, Zone } from '../generated/constants'

import type { GamePhase, Rank, InstanceFamily, EffectDuration } from '../generated/constants'

export interface ClientGameState {
  gameId: string
  currentTurn: number
  currentPhase: GamePhase
  activePlayer: number
  isMyTurn: boolean
  my: PlayerView
  opponent: OpponentView
  available_actions?: AvailableAction[]
}

export type AvailableAction =
  | { type: 'play_card'; hand_instance_id: string; card_id: number; valid_zones?: string[]; valid_targets?: string[]; cost?: number }
  | { type: 'attack'; source_instance_id: string; valid_targets: string[] }
  | { type: 'scale_up'; source_instance_id: string; cost: number; target_rank: string; needs_family: boolean }
  | { type: 'distribute_dv'; source_instance_id: string; remaining_capacity: number }
  | { type: 'activate_effect'; source_instance_id: string; valid_targets?: string[]; effect_target_type: string }
  | { type: 'set_reactive'; source_instance_id: string }
  | { type: 'discard_hand'; required_count: number }
  | { type: 'end_phase' }
  | { type: 'select_starter'; card_id: number; valid_zones: string[] }

export interface PlayerView {
  playerNum: number
  budget: number
  dvPool: number
  timeBank: number
  field: Field
  hand: HandCard[]
  repoCount: number
  trashCount: number
}

export interface OpponentView {
  playerNum: number
  budget: number
  dvPool: number
  timeBank: number
  field: OpponentField
  handCount: number
  repoCount: number
  trashCount: number
}

export interface Field {
  frontend: (ResourceInstance | null)[] // 3 slots
  backend: (ResourceInstance | null)[] // 3 slots
  support: (SupportInstance | null)[] // 3 slots
}

export interface OpponentField {
  frontend: (ResourceInstance | null)[]
  backend: (ResourceInstance | null)[]
  support: (HiddenSupportInstance | null)[]
}

export interface ResourceInstance {
  instanceId: string
  cardId: number
  rank: Rank
  instanceFamily: InstanceFamily
  currentAV: number
  maxAV: number
  currentTP: number
  maxTP: number
  currentDVGen: number
  maxDVGen: number
  damage: number
  attachments: AttachmentRef[]
  temporaryEffects: TemporaryEffect[]
  monetizedAmount: number
  hasAttacked: boolean
  effectUsedThisTurn: boolean
  deployedOnTurn: number
  deployOrder: number
}

export interface SupportInstance {
  instanceId: string
  cardId: number
  faceDown: boolean
  deployOrder: number
  effectUsedThisTurn: boolean
}

export interface HiddenSupportInstance {
  instanceId: string
  cardId: number // 0 if face-down
  faceDown: boolean
}

export interface HandCard {
  instanceId: string
  cardId: number
}

export interface AttachmentRef {
  instanceId: string
  cardId: number
}

export interface TemporaryEffect {
  effectType: string
  value: number
  duration: EffectDuration
  sourceId: string
}
