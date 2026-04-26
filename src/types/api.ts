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

/** PlayerResponse は GET /player の API レスポンス型です。
 * name はオンボード途中までは null。表示名はオンボード内 name 入力ステップで
 * `PUT /api/v1/onboarding/name` 経由で確定する。
 */
export interface PlayerResponse {
  player_id: string
  firebase_uid: string
  name?: string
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

/** OnboardingStatusResponse は GET /onboarding/status の API レスポンス型です */
export interface OnboardingStatusResponse {
  player_id: string
  onboarded: boolean
  completed_at?: string
}

/** OnboardingCheckpoint はオンボーディング再開時の次の演出位置を表します。
 * account の Name / SelectedFaction nullable 状態と完了マークから派生する。
 */
export type OnboardingCheckpoint = 'started' | 'name_set' | 'faction_set' | 'completed'

/** OnboardingResumeResponse は GET /onboarding/resume の API レスポンス型です */
export interface OnboardingResumeResponse {
  player_id: string
  next_checkpoint: OnboardingCheckpoint
}

/** OnboardingScriptResponse は GET /onboarding/script の API レスポンス型です */
export interface OnboardingScriptResponse {
  script: string
}

/** OnboardingCompleteResponse は POST /onboarding/complete の API レスポンス型です */
export interface OnboardingCompleteResponse {
  message: string
  player_id: string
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
