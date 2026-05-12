/** REST API レスポンス型（クライアント↔ゲートウェイ契約） */

import type { NpcModelEntry as NpcModel } from '@kenyamaneko/overload-party-game-state'

export type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'
export type { NpcModel }

// account / news / scenario サービスの client 公開型を再エクスポート。
// shape の SSoT は各サービスの data/openapi.yaml にあり、openapi-typescript で
// 生成された型を直接消費する。
export type {
  PlayerResponse,
  BattleLimitResponse,
  OnboardingStatus,
} from '@kenyamaneko/overload-party-api-account'
export type {
  OnboardingScriptResponse,
  OnboardingCompleteResponse,
} from '@kenyamaneko/overload-party-api-scenario'
export type { Source as CloudNewsSource } from '@kenyamaneko/overload-party-api-news'

/** VersionResponse は GET /version の API レスポンス型です */
export interface VersionResponse {
  minimumVersion: string
  latestVersion: string
  forceUpdate: boolean
  storeUrl: string
}

/** SelectFactionResponse は POST /player/select-faction の API レスポンス型です */
export interface SelectFactionResponse {
  message: string
  faction: string
  cards_granted: number
}

// HealthResponse はサーバーが正式な型を持たない運用エンドポイント。client 側で保持。
export interface HealthResponse {
  status: 'ok' | 'maintenance'
  message?: string
  estimatedEndTime?: string
}

// NpcModelsResponse は Gateway パススルーのラッパー。client 側で保持。
export interface NpcModelsResponse {
  models: NpcModel[]
}
