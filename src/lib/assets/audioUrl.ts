import { assetUrl } from './assetUrl'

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
  return assetUrl(`/audio/bgm/${track}.mp3`)
}

export function getSEUrl(sound: SESound): string {
  return assetUrl(`/audio/se/${sound}.mp3`)
}
