/** REST API レスポンス型（クライアント↔ゲートウェイ契約） */

import type { NpcModel } from '@kenyamaneko/overload-party-card-types'
import type { CloudNewsSource } from '@kenyamaneko/overload-party-newsfeed-constants'

export type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'
export type { CloudNewsSource } from '@kenyamaneko/overload-party-newsfeed-constants'
export type { NpcModel }

/** VersionResponse は GET /version の API レスポンス型です */
export interface VersionResponse {
  minimumVersion: string
  latestVersion: string
  forceUpdate: boolean
  storeUrl: string
}

/** PlayerResponse は GET /player の API レスポンス型です */
export interface PlayerResponse {
  player_id: string
  firebase_uid: string
  username: string
  level: number
  exp: number
  is_premium: boolean
  equipped_icon_no?: number
  selected_faction?: string
  premium_expires_at?: string
  created_at: string
  updated_at: string
  level_exp_current: number
  level_exp_required: number
}

/** BattleLimitResponse は GET /player/battle-limit の API レスポンス型です */
export interface BattleLimitResponse {
  daily_battle_count: number
  daily_battle_limit: number
  can_battle: boolean
}

/** NewsArticle はニュース記事の API レスポンス型です */
export interface NewsArticle {
  article_id: string
  source: CloudNewsSource
  title: string
  summary?: string
  tags: string[]
  published_at?: string
  fetched_at: string
}

/** Announcement は単一のお知らせエントリを表します */
export interface Announcement {
  id: string
  title: string
  body: string
  type: 'info' | 'warning' | 'maintenance'
  published_at: string
  expires_at?: string
}

/** DailyTip はデイリー Tips のエントリを表します */
export interface DailyTip {
  id: string
  text: string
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
