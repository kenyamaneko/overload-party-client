/** ユーザー設定 REST API 型 */

/** UserSettings はプレイヤーごとのアプリケーション設定を保持します */
export interface UserSettings {
  player_id: string
  language: string
  bgm_volume: number
  se_volume: number
  push_enabled: boolean
  updated_at: string
}

/** UpdateSettingsRequest は PUT /player/settings のリクエストボディです */
export interface UpdateSettingsRequest {
  language: string
  bgm_volume: number
  se_volume: number
  push_enabled: boolean
}
