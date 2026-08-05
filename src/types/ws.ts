// ================================================================
// WebSocket プロトコル型
// ================================================================

import type { Zone, InstanceFamily, Rank } from '@kenyamaneko/overload-party-game-design-constants'
import type { WSServerMsgType } from '@kenyamaneko/overload-party-ws-constants'
import type {
  PlayCardEventData,
  AttachCardEventData,
  AttackEventData,
  ScaleUpEventData,
  MonetizeEventData,
  DiscardHandEventData,
  UseIgnitionEventData,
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
  use_ignition: UseIgnitionEventData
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

/** WSMessageDataMap は data を伴うサーバーメッセージ種別と、その data の型の対応。 */
interface WSMessageDataMap {
  match_found: MatchFoundMessage
  game_state: ClientGameState
  game_state_restore: ClientGameState
  game_over: GameOverMessage
  action_rejected: ActionRejectedMessage
  stamp_used: StampUsedMessage
  error: ErrorMessage
  game_entered: GameEnteredMessage
  action_performed: ActionPerformedMessage
  turn_controls: TurnControlsMessage
  npc_battle_created: NPCBattleCreatedMessage
}

/** WSEnvelope はサーバーから届く WS メッセージのエンベロープ。 */
export type WSEnvelope = {
  [T in WSServerMsgType]: T extends keyof WSMessageDataMap
    ? { type: T; data: WSMessageDataMap[T] }
    : { type: T }
}[WSServerMsgType]

// --- クライアント固有型 ---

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

/** isActionOfType は action_type による絞り込みで action_data を EventDataMap[T] に narrow する型ガード。 */
export function isActionOfType<T extends keyof EventDataMap>(
  action: ActionPerformedMessage,
  type: T,
): action is ActionPerformedMessage<T> {
  return action.action_type === type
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

export interface UseIgnitionRequest {
  instanceId: string
  targetInstanceIds?: string[]
}
