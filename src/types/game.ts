// ================================================================
// Game State Types — re-exported from @kenyamaneko/overload-party-gamedata/models
// ================================================================

export type { GamePhase, Rank, InstanceFamily, EffectDuration, Zone } from '@kenyamaneko/overload-party-gamedata/constants'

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
} from '@kenyamaneko/overload-party-gamedata/models'

import type { AvailableAction as _AvailableAction } from '@kenyamaneko/overload-party-gamedata/variantTypes'

// set_reactive: バトルエンジン未実装（constants にアクション種別のみ存在）
// discard_hand: AvailableAction として列挙されない（TurnControls.discardRequired で直接送信）
export type AvailableAction =
  | _AvailableAction
  | { type: 'set_reactive'; sourceInstanceID: string }
  | { type: 'discard_hand'; handInstanceID: string }
