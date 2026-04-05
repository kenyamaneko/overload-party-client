/** REST API response types */

export type { FactionId, CloudNewsSource } from '@kenyamaneko/overload-party-gamedata/constants'
export type { NpcModel } from '@kenyamaneko/overload-party-gamedata/models'

export type {
  PlayerResponse,
  BattleLimitResponse,
  Announcement,
  DailyTip,
  NewsArticle,
  VersionResponse,
  SelectFactionResponse,
} from '@kenyamaneko/overload-party-api/models'

// HealthResponse はサーバーが正式な型を持たない運用エンドポイント。ローカル維持
export interface HealthResponse {
  status: 'ok' | 'maintenance'
  message?: string
  estimatedEndTime?: string
}

// NpcModelsResponse は Gateway パススルーのラッパー。ローカル維持
import type { NpcModel } from '@kenyamaneko/overload-party-gamedata/models'
export interface NpcModelsResponse {
  models: NpcModel[]
}
