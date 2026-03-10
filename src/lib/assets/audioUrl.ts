const CDN_BASE = import.meta.env.VITE_CARD_CDN_BASE ?? 'https://cdn.example.com'

export type BGMTrack = 'title' | 'home' | 'battle' | 'result'
export type SESound =
  | 'card_play'
  | 'attack'
  | 'destroy'
  | 'scale_up'
  | 'activate_effect'
  | 'monetize'
  | 'turn_start'
  | 'battle_start'
  | 'victory'
  | 'defeat'
  | 'button'
  | 'match_found'
  | 'stamp'

export function getBGMUrl(track: BGMTrack): string {
  return `${CDN_BASE}/audio/bgm/${track}.mp3`
}

export function getSEUrl(sound: SESound): string {
  return `${CDN_BASE}/audio/se/${sound}.mp3`
}
