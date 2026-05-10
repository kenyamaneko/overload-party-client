/** REST API レスポンス型（クライアント↔ゲートウェイ契約） */

import type { NpcModelEntry as NpcModel } from '@kenyamaneko/overload-party-game-state'

export type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'
export type { NpcModel }

/** CloudNewsSource はクラウドニュース記事の出典タグ。
 * newsfeed-constants-npm が GitHub Packages のままで Cloudsmith 移行待ちのため、
 * 移行完了までは client 側で同 SSoT 値 (data/newsfeed_constants.yaml) を inline する。 */
export type CloudNewsSource = 'aws' | 'google-cloud' | 'azure' | 'oci' | 'other'

/** VersionResponse は GET /version の API レスポンス型です */
export interface VersionResponse {
  minimumVersion: string
  latestVersion: string
  forceUpdate: boolean
  storeUrl: string
}

/** OnboardingStatus はオンボード進行ステートマシンの 4 値。account.players.onboarding_status の SSoT。
 * クライアントはログイン時に PlayerResponse.onboarding_status を読んで画面遷移を決める。
 */
export type OnboardingStatus = 'not_started' | 'name_set' | 'faction_set' | 'completed'

/** PlayerResponse は GET /player の API レスポンス型です。
 * name はオンボード途中までは null。表示名はオンボード内 name 入力ステップで
 * `PUT /api/v1/onboarding/name` 経由で確定する。
 * onboarding_status はオンボード進行の SSoT で、再起動・別端末ログイン時の
 * 画面遷移判定に使う。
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
  onboarding_status: OnboardingStatus
  premium_expires_at?: string
  created_at: string
  updated_at: string
  level_exp_current: number
  level_exp_required: number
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
