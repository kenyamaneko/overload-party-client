// ================================================================
// WebSocket Protocol Types
// Unity の WSMessage.cs / ActionRequests.cs からの移植
// ================================================================

import type { Zone, GameActionType, InstanceFamily, Rank } from '@kenyamaneko/overload-party-gamedata/constants'
import type { EventDataMap } from '@kenyamaneko/overload-party-gamedata/eventData'
import type { ClientGameState, TurnControls } from './game'

export type { GameActionType } from '@kenyamaneko/overload-party-gamedata/constants'
export type { EventDataMap } from '@kenyamaneko/overload-party-gamedata/eventData'

// --- Envelope ---

export type WSEnvelope =
  | { type: 'match_found'; data: MatchFoundMessage }
  | { type: 'game_state'; data: ClientGameState }
  | { type: 'game_over'; data: GameOverMessage }
  | { type: 'action_rejected'; data: ActionRejectedMessage }
  | { type: 'stamp_used'; data: StampUsedMessage }
  | { type: 'error'; data: ErrorMessage }
  | { type: 'matchmaking_started' }
  | { type: 'matchmaking_cancelled' }
  | { type: 'game_entered'; data: GameEnteredMessage }
  | { type: 'game_state_restore'; data: ClientGameState }
  | { type: 'action_performed'; data: ActionPerformedMessage }
  | { type: 'turn_controls'; data: TurnControls }
  | { type: 'npc_battle_created'; data: NPCBattleCreatedMessage }
  | { type: 'pong' }
  | { type: 'spectate_joined'; data: SpectateJoinedMessage }
  | { type: 'spectate_update'; data: ClientGameState }
  | { type: 'spectate_ended'; data: SpectateEndedMessage }
  | { type: 'spectate_stamp_broadcast'; data: SpectateStampBroadcastMessage }
  | { type: 'spectate_error'; data: SpectateErrorMessage }
  | { type: 'opponent_disconnected' }
  | { type: 'opponent_reconnected' }

/** 後方互換用: 未知のメッセージタイプを受け入れる汎用エンベロープ */
export interface UnknownEnvelope {
  type: string
  data?: unknown
}

// --- Client → Server ---

export type ClientMessageType =
  | 'matchmaking_start'
  | 'matchmaking_cancel'
  | 'npc_battle_start'
  | 'game_enter'
  | 'game_action'
  | 'use_stamp'
  | 'ping'

export interface MatchmakingStartPayload {
  deck_id: number
}

export interface GameEnterPayload {
  game_id: string
  deck_id: number
}

export interface GameActionPayload {
  game_id: string
  action_type: GameActionType
  data: Record<string, unknown>
}

export interface UseStampPayload {
  game_id: string
  stamp_no: number
}

// --- Server → Client ---

export type ServerMessageType =
  | 'match_found'
  | 'game_state'
  | 'game_state_restore'
  | 'game_over'
  | 'action_rejected'
  | 'stamp_used'
  | 'error'
  | 'matchmaking_started'
  | 'matchmaking_cancelled'
  | 'game_entered'
  | 'action_performed'
  | 'turn_controls'
  | 'npc_battle_created'
  | 'opponent_disconnected'
  | 'opponent_reconnected'
  | 'pong'

export interface GameEnteredMessage {
  game_id: string
}

export interface MatchFoundMessage {
  game_id: string
  player1_id: string
  player2_id: string
}

export interface GameOverMessage {
  game_id: string
  winner_num: number
  win_reason: string
}

export interface ActionRejectedMessage {
  game_id: string
  action_type: string
  reason: string
}

export interface StampUsedMessage {
  game_id: string
  player_id: string
  stamp_no: number
}

export interface ErrorMessage {
  error_code: string
  message: string
  retryable: boolean
}

export interface ActionPerformedMessage<T extends string = string> {
  sequence: number
  action_type: T
  action_data: T extends keyof EventDataMap ? EventDataMap[T] : Record<string, unknown>
  state: ClientGameState
}

/** battle_start アクションのデータ (EventDataMap に含まれないゲームフロー系イベント) */
export interface BattleStartEventData {
  my_name?: string
  my_level?: number
  opponent_name?: string
  opponent_level?: number | null
  match_type?: string
}

/** turn_start アクションのデータ */
export interface TurnStartEventData {
  turn?: number
  is_my_turn?: boolean
}

export interface NPCBattleCreatedMessage {
  game_id: string
  player1_id: string
  player2_id: string
}

// --- Spectate messages ---

export interface SpectateJoinedMessage {
  game_id: string
  player1_id: string
  player2_id: string
  state: ClientGameState
}

export interface SpectateEndedMessage {
  game_id: string
  winner_num: number
  win_reason: string
}

export interface SpectateStampBroadcastMessage {
  game_id: string
  spectator_id: string
  stamp_no: number
}

export interface SpectateErrorMessage {
  error_code: string
  message: string
}

// --- Action Request Types ---

export interface CardPosition {
  zone: Zone
  index: number
}

export interface PlayCardRequest {
  cardInstanceId: string
  position: CardPosition
  targetInstanceId?: string
}

export interface AttackRequest {
  attackerInstanceId: string
  targetInstanceId: string
}

export interface ScaleUpRequest {
  componentInstanceId: string
  targetRank: Rank
  instanceFamily?: InstanceFamily
}

export interface DVDistribution {
  componentInstanceId: string
  amount: number
}

export interface DistributeDVRequest {
  distributions: DVDistribution[]
}

export interface DiscardHandRequest {
  cardInstanceIds: string[]
}

export interface UseEffectRequest {
  instanceId: string
  targetInstanceIds?: string[]
}
