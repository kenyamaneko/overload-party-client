// ================================================================
// ゲーム状態型 — @kenyamaneko/overload-party-game-state から再エクスポート
// ================================================================

export type { Rank, InstanceFamily, Zone } from '@kenyamaneko/overload-party-game-design-constants'
export type { GamePhase, EffectDuration } from '@kenyamaneko/overload-party-game-logic-constants'

export type {
  DeployedResource,
  DeployedSupport,
  HiddenDeployedSupport,
  UndeployedCard,
  TemporaryEffect,
  TurnControlsMessage,
} from '@kenyamaneko/overload-party-game-state'

import type {
  ClientGameState as _ClientGameState,
  PlayerView as _PlayerView,
  OpponentView as _OpponentView,
  Field as _Field,
  OpponentField as _OpponentField,
  DeployedResource as _DeployedResource,
  DeployedSupport as _DeployedSupport,
  HiddenDeployedSupport as _HiddenDeployedSupport,
} from '@kenyamaneko/overload-party-game-state'

// サーバは「3 スロット固定、空き枠は null」の positional array を送るが、battle openapi の
// nullable annotation 漏れで upstream は `T[]` を生成する。validZones の index 整合のため
// client では (T | null)[] に再 narrow する。
export type Field = Omit<_Field, 'frontend' | 'backend' | 'support'> & {
  frontend: (_DeployedResource | null)[]
  backend: (_DeployedResource | null)[]
  support: (_DeployedSupport | null)[]
}

export type OpponentField = Omit<_OpponentField, 'frontend' | 'backend' | 'support'> & {
  frontend: (_DeployedResource | null)[]
  backend: (_DeployedResource | null)[]
  support: (_HiddenDeployedSupport | null)[]
}

export type PlayerView = Omit<_PlayerView, 'field'> & { field: Field }
export type OpponentView = Omit<_OpponentView, 'field'> & { field: OpponentField }
export type ClientGameState = Omit<_ClientGameState, 'myView' | 'oppView'> & {
  myView: PlayerView
  oppView: OpponentView
}

import type { components as _gameStateComponents } from '@kenyamaneko/overload-party-game-state'

type _ActionSchemas = _gameStateComponents['schemas']

// set_reactive: バトルエンジン未実装（constants にアクション種別のみ存在）
// discard_hand: AvailableAction として列挙されない（TurnControls.discardRequired で直接送信）
export type AvailableAction =
  | _ActionSchemas['PlayCardAction']
  | _ActionSchemas['AttackAction']
  | _ActionSchemas['ScaleUpAction']
  | _ActionSchemas['MonetizeAction']
  | _ActionSchemas['UseIgnitionAction']
  | _ActionSchemas['UseInitiativeAction']
  | _ActionSchemas['ResolvePendingChoiceAction']
  | { type: 'set_reactive'; sourceInstanceID: string }
  | { type: 'discard_hand'; handInstanceID: string }
