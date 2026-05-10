// ================================================================
// WebSocket プロトコル型
// ================================================================

import type { Zone, InstanceFamily, Rank } from '@kenyamaneko/overload-party-game-design-constants'
import type {
  PlayCardEventData,
  AttachCardEventData,
  AttackEventData,
  ScaleUpEventData,
  MonetizeEventData,
  DiscardHandEventData,
  UseEffectEventData,
  PhaseChangeEventData,
  PhaseEndEventData,
  TurnEndEventData,
  BattleStartEventData,
  TurnStartEventData,
  ReactiveRevealedEventData,
  SelectSlotEventData,
  GameOverEventData,
} from '@kenyamaneko/overload-party-game-state'
import type { ClientGameState, TurnControlsMessage } from './game'

// --- 上流パッケージからの再エクスポート ---

export type { GameActionType } from '@kenyamaneko/overload-party-game-logic-constants'
export type { BattleStartEventData, TurnStartEventData } from '@kenyamaneko/overload-party-game-state'

/**
 * EventDataMap は action_type のリテラル文字列をサーバ生成の `*EventData` 型へ写像する。
 * v0.1.2 で上流パッケージから EventDataMap export が削除されたため、client 側で局所定義し
 * `ActionPerformedMessage<T>.action_data` の条件型解決を維持する。
 */
export interface EventDataMap {
  play_card: PlayCardEventData
  attach_card: AttachCardEventData
  attack: AttackEventData
  scale_up: ScaleUpEventData
  monetize: MonetizeEventData
  discard_hand: DiscardHandEventData
  use_effect: UseEffectEventData
  phase_change: PhaseChangeEventData
  phase_end: PhaseEndEventData
  turn_end: TurnEndEventData
  battle_start: BattleStartEventData
  turn_start: TurnStartEventData
  reactive_revealed: ReactiveRevealedEventData
  select_slot: SelectSlotEventData
  game_over: GameOverEventData
}

// --- WS サーバー→クライアント メッセージペイロード ---

export interface ErrorMessage {
  error_code: string
  message: string
  retryable: boolean
}

export interface MatchFoundMessage {
  game_id: string
}

export interface GameOverMessage {
  game_id: string
  winning_player_num: number
  win_reason: string
}

export interface ActionRejectedMessage {
  game_id: string
  action_type: string
  reason: string
}

export interface StampUsedMessage {
  game_id: string
  player_num: number
  stamp_no: number
}

export interface NPCBattleCreatedMessage {
  game_id: string
}

export interface SpectateEndedMessage {
  game_id: string
  winning_player_num: number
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

export type OpponentDisconnectedMessage = Record<string, never>

export type OpponentReconnectedMessage = Record<string, never>

// --- WS クライアント→サーバー メッセージペイロード ---

export interface MatchmakingStartMessage {
  deck_id: number
}

export interface GameEnterMessage {
  game_id: string
  deck_id: number
}

export interface GameActionMessage {
  game_id: string
  action_type: string
  data: Record<string, unknown>
}

export interface UseStampMessage {
  game_id: string
  stamp_no: number
}

export interface NPCBattleStartMessage {
  deck_id: number
  npc_model: string
}

// --- エンベロープ ---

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

// --- クライアント固有型 ---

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

/** ActionPerformedMessage はサーバー由来の汎用型を client の ClientGameState で型付けし直した拡張版 */
export interface ActionPerformedMessage<T extends string = string> {
  sequence: number
  action_type: T
  action_data: T extends keyof EventDataMap ? EventDataMap[T] : Record<string, unknown>
  state: ClientGameState
}

/** SpectateJoinedMessage はサーバー由来の汎用型を client の ClientGameState で型付けし直した拡張版 */
export interface SpectateJoinedMessage {
  game_id: string
  player1_id: string
  player2_id: string
  state: ClientGameState
}

// --- アクション要求型 ---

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
