/** REST API response types */

export type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'
export type { CloudNewsSource } from '@kenyamaneko/overload-party-newsfeed-constants'
import type { NpcModel } from '@kenyamaneko/overload-party-card-types'
export type { NpcModel }

export type {
  PlayerResponse,
  BattleLimitResponse,
  Announcement,
  DailyTip,
  NewsArticle,
  VersionResponse,
  SelectFactionResponse,
} from '@kenyamaneko/overload-party-api-client'

// HealthResponse はサーバーが正式な型を持たない運用エンドポイント。ローカル維持
export interface HealthResponse {
  status: 'ok' | 'maintenance'
  message?: string
  estimatedEndTime?: string
}

// NpcModelsResponse は Gateway パススルーのラッパー。ローカル維持
export interface NpcModelsResponse {
  models: NpcModel[]
}
