export interface EpisodeWithStatus {
  episode_id: string
  faction: string | null
  episode_number: number
  title: string
  thumbnail_url: string | null
  is_unlocked: boolean
  is_completed: boolean
  lock_reason: LockReason | null
}

export interface LockReason {
  type: 'level' | 'faction' | 'episode'
  required: number | string
  current?: number | string
}
