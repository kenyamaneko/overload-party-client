/** シナリオ REST API レスポンス型 */

/** LockReason はエピソードの未達成アンロック条件を表します */
export interface LockReason {
  type: 'level' | 'faction' | 'episode'
  required: unknown
  current?: unknown
}

/** EpisodeWithStatus はアンロック状態付きエピソードの API レスポンス型です */
export interface EpisodeWithStatus {
  episode_id: string
  faction: string | null
  episode_number: number
  title: string
  thumbnail_url: string | null
  is_unlocked: boolean
  is_completed: boolean
  lock_reasons: LockReason[]
}

/** ScenarioScriptResponse は GET /scenarios/{episodeId}/script の API レスポンス型です */
export interface ScenarioScriptResponse {
  episode_id: string
  script: string
}

/** ScenarioCompleteResponse は POST /scenarios/{episodeId}/complete の API レスポンス型です */
export interface ScenarioCompleteResponse {
  message: string
  episode_id: string
}
