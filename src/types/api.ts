/** REST API response types */

export interface HealthResponse {
  status: 'ok' | 'maintenance'
  message?: string
  estimatedEndTime?: string
}

export interface VersionResponse {
  minimumVersion: string
  latestVersion: string
  forceUpdate: boolean
  storeUrl?: string
}

export type { FactionId } from '@kenyamaneko/overload-party-gamedata/constants'

import type { FactionId } from '@kenyamaneko/overload-party-gamedata/constants'

/** Player object returned by the server (matches model.Player). */
export interface Player {
  player_id: string
  firebase_uid: string
  username: string
  level: number
  exp: number
  is_premium: boolean
  equipped_icon_no?: number | null
  selected_faction?: FactionId | null
  premium_expires_at?: string | null
  created_at: string
  level_exp_current?: number
  level_exp_required?: number
  updated_at: string
}

/** Response from POST /player/select-faction */
export interface SelectFactionResponse {
  message: string
  faction: string
  cards_granted: number
}

/** Response from GET /player/battle-limit */
export interface BattleLimitResponse {
  daily_battle_count: number
  daily_battle_limit: number
  can_battle: boolean
}

export interface AnnouncementItem {
  id: string
  title: string
  body: string
  type: 'info' | 'event' | 'maintenance'
  createdAt: string
}

export interface DailyTip {
  id: string
  text: string
}

export type CloudNewsSource = 'aws' | 'google-cloud' | 'azure' | 'oci' | 'other'

export interface CloudNewsItem {
  article_id: string
  source: CloudNewsSource
  title: string
  summary?: string
  tags: string[]
  published_at?: string
  fetched_at: string
}

export interface NpcModel {
  model: string
  faction: string
  difficulty: string
}

export interface NpcModelsResponse {
  models: NpcModel[]
}
