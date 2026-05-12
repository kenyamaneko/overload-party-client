/** client 固有派生型 / gateway 残置エンドポイントの REST 型を置く。
 *
 * 各サービスの公開型は `@kenyamaneko/overload-party-api-<service>` を消費側で
 * 直接 import する (中間 re-export は置かない)。ここに集約しないことで
 * 「型の責任は所有サービスにある」というレイヤ境界を明示する。 */

import type { NpcModelEntry as NpcModel } from '@kenyamaneko/overload-party-game-state'

export type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'
export type { NpcModel }

/** VersionResponse は GET /api/v1/version の API レスポンス型 */
export interface VersionResponse {
  minimumVersion: string
  latestVersion: string
  forceUpdate: boolean
  storeUrl: string
}

/** SelectFactionResponse は POST /api/v1/account/me/factions/select の API レスポンス型 */
export interface SelectFactionResponse {
  message: string
  faction: string
  cards_granted: number
}

/** HealthResponse はサーバーが正式な型を持たない運用エンドポイント */
export interface HealthResponse {
  status: 'ok' | 'maintenance'
  message?: string
  estimatedEndTime?: string
}

/** NpcModelsResponse は Gateway 経由の battle /api/v1/npc/models レスポンス wrapper */
export interface NpcModelsResponse {
  models: NpcModel[]
}
