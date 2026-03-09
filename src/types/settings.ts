/** サーバーから返却されるユーザー設定。volume は 0-100 スケール。 */
export interface ServerSettings {
  player_id: string
  language: string
  bgm_volume: number
  se_volume: number
  push_enabled: boolean
  updated_at: string
}

/** サーバーへ送信するユーザー設定更新リクエスト。 */
export interface UpdateSettingsRequest {
  language: string
  bgm_volume: number
  se_volume: number
  push_enabled: boolean
}
