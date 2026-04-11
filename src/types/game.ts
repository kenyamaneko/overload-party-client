// ================================================================
// Game State Types — re-exported from @kenyamaneko/overload-party-game-state
// ================================================================

export type { Rank, InstanceFamily, Zone } from '@kenyamaneko/overload-party-game-design-constants'
export type { GamePhase, EffectDuration } from '@kenyamaneko/overload-party-game-logic-constants'

export type {
  ClientGameState,
  PlayerView,
  OpponentView,
  Field,
  OpponentField,
  DeployedResource,
  DeployedSupport,
  HiddenDeployedSupport,
  UndeployedCard,
  TemporaryEffect,
  TurnControlsMessage,
} from '@kenyamaneko/overload-party-game-state'

import type { AvailableAction as _AvailableAction } from '@kenyamaneko/overload-party-game-state'

// set_reactive: バトルエンジン未実装（constants にアクション種別のみ存在）
// discard_hand: AvailableAction として列挙されない（TurnControls.discardRequired で直接送信）
export type AvailableAction =
  | _AvailableAction
  | { type: 'set_reactive'; sourceInstanceID: string }
  | { type: 'discard_hand'; handInstanceID: string }
