// ================================================================
// Game State Types
// Type aliases re-exported from generated constants (data/constants.json)
// ================================================================

export type { GamePhase, Rank, InstanceFamily, EffectDuration, Zone } from '@kenyamaneko/overload-party-generated/constants'

import type { GamePhase, Rank, InstanceFamily, EffectDuration } from '@kenyamaneko/overload-party-generated/constants'

export interface ClientGameState {
  gameId: string
  currentTurn: number
  currentPhase: GamePhase
  activePlayer: number
  isMyTurn: boolean
  turnStartedAt: string
  my: PlayerView
  opponent: OpponentView
}

export type AvailableAction =
  | { type: 'play_card'; hand_instance_id: string; card_id: number; valid_zones?: string[]; valid_targets?: string[]; cost?: number; choice_options?: string[] }
  | { type: 'attack'; source_instance_id: string; valid_targets: string[] }
  | { type: 'scale_up'; source_instance_id: string; target_rank: Rank; instance_family?: InstanceFamily }
  | { type: 'monetize'; source_instance_id: string; remaining_capacity: number }
  | { type: 'activate_effect'; source_instance_id: string; valid_targets?: string[]; effect_target_type: string }
  | { type: 'set_reactive'; source_instance_id: string }
  | { type: 'migrate'; source_instance_id: string; valid_targets: string[] }
  | { type: 'discard_hand'; hand_instance_id: string }

export interface TurnControls {
  can_end_phase: boolean
  discard_required: number
}

export interface PlayerView {
  playerNum: number
  budget: number
  insightPool: number
  timeBank: number
  field: Field
  hand: HandCard[]
  repoCount: number
  trashCount: number
  trash: HandCard[]
  available_actions?: AvailableAction[]
}

export interface OpponentView {
  playerNum: number
  budget: number
  insightPool: number
  timeBank: number
  field: OpponentField
  handCount: number
  repoCount: number
  trashCount: number
  trash: HandCard[]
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
  currentYield: number
  maxYield: number
  damage: number
  attachments: AttachmentRef[]
  temporaryEffects: TemporaryEffect[]
  monetizedAmount: number
  hasAttacked: boolean
  effectUsedThisTurn: boolean
  deployedOnTurn: number
  deployOrder: number
  faceDown: boolean
  elasticBonus: number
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
