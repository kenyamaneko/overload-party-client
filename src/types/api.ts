/** REST API response types */

export type { FactionId } from '@kenyamaneko/overload-party-gamedata/game-design'
export type { CloudNewsSource } from '@kenyamaneko/overload-party-gamedata/newsfeed'
import type { NpcModel } from '@kenyamaneko/overload-party-gamedata/models'
export type { NpcModel }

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
export interface NpcModelsResponse {
  models: NpcModel[]
}
