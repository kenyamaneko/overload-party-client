// ================================================================
// Game State Types
// Type aliases re-exported from generated constants (data/constants.json)
// ================================================================

export type { GamePhase, Rank, InstanceFamily, EffectDuration, Zone } from '@kenyamaneko/overload-party-gamedata/constants'
export type { AvailableAction } from '@kenyamaneko/overload-party-gamedata/variantTypes'

import type { GamePhase, Rank, InstanceFamily, EffectDuration } from '@kenyamaneko/overload-party-gamedata/constants'
import type { AvailableAction } from '@kenyamaneko/overload-party-gamedata/variantTypes'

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
  cardId: string
  artNo: number
  rank: Rank
  instanceFamily: InstanceFamily
  currentAV: number
  maxAV: number
  currentTP: number
  maxTP: number
  currentYield: number
  maxYield: number
  damage: number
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
  cardId: string
  artNo: number
  faceDown: boolean
  deployOrder: number
  effectUsedThisTurn: boolean
  targetInstanceId?: string
}

export interface HiddenSupportInstance {
  instanceId: string
  cardId: string
  artNo: number
  faceDown: boolean
  peeked: boolean
}

export interface HandCard {
  instanceId: string
  cardId: string
  artNo: number
}

export interface TemporaryEffect {
  effectType: string
  value: number
  duration: EffectDuration
  sourceId: string
}
