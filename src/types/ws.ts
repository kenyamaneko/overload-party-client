// ================================================================
// WebSocket Protocol Types
// ================================================================

import type { Zone, InstanceFamily, Rank } from '@kenyamaneko/overload-party-gamedata/game-design'
import type { EventDataMap } from '@kenyamaneko/overload-party-gamedata/eventData'
import type { ClientGameState, TurnControlsMessage } from './game'

// --- Re-exports from gamedata package ---

export type { GameActionType } from '@kenyamaneko/overload-party-gamedata/game-logic'
export type { EventDataMap } from '@kenyamaneko/overload-party-gamedata/eventData'

export type {
  ErrorMessage,
  MatchFoundMessage,
  GameOverMessage,
  ActionRejectedMessage,
  StampUsedMessage,
  NPCBattleCreatedMessage,
  SpectateJoinedMessage as SpectateJoinedMessageBase,
  SpectateEndedMessage,
  SpectateStampBroadcastMessage,
  SpectateErrorMessage,
  OpponentDisconnectedMessage,
  OpponentReconnectedMessage,
  MatchmakingStartMessage,
  GameEnterMessage,
  GameActionMessage,
  UseStampMessage,
  NPCBattleStartMessage,
} from '@kenyamaneko/overload-party-api/wsMessages'

import type {
  ErrorMessage,
  MatchFoundMessage,
  GameOverMessage,
  ActionRejectedMessage,
  StampUsedMessage,
  NPCBattleCreatedMessage,
  SpectateEndedMessage,
  SpectateStampBroadcastMessage,
  SpectateErrorMessage,
} from '@kenyamaneko/overload-party-api/wsMessages'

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
  | { type: 'turn_controls'; data: TurnControlsMessage }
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

// --- Client-specific types ---

export type ClientMessageType =
  | 'matchmaking_start'
  | 'matchmaking_cancel'
  | 'npc_battle_start'
  | 'game_enter'
  | 'game_action'
  | 'use_stamp'
  | 'ping'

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

/** game_entered はパッケージに含まれないクライアント固有のメッセージ */
export interface GameEnteredMessage {
  game_id: string
}

/** パッケージの ActionPerformedMessage を拡張: state を ClientGameState に型付け */
export interface ActionPerformedMessage<T extends string = string> {
  sequence: number
  action_type: T
  action_data: T extends keyof EventDataMap ? EventDataMap[T] : Record<string, unknown>
  state: ClientGameState
}

/** パッケージの SpectateJoinedMessage を拡張: state を ClientGameState に型付け */
export interface SpectateJoinedMessage {
  game_id: string
  player1_id: string
  player2_id: string
  state: ClientGameState
}

export type { BattleStartEventData, TurnStartEventData } from '@kenyamaneko/overload-party-gamedata/eventData'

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
