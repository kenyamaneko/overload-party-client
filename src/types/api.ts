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

export type { FactionId } from '../generated/constants'
export type MotivationId = 'learn' | 'fun' | 'social'

import type { FactionId } from '../generated/constants'

export interface PlayerProfile {
  id: string
  name: string
  faction: FactionId | null
  motivation: MotivationId | null
  level: number
  exp: number
  isNewPlayer: boolean
}

export interface PlayerInfo {
  id: string
  name: string
  faction: FactionId | null
  level: number
  exp: number
  nextLevelExp: number
  dailyBattleCount: number
  dailyBattleLimit: number
  isPremium: boolean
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
