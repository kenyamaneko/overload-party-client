import { assetUrl } from './assetUrl'

export type BGMTrack = 'title' | 'home' | 'battle' | 'result'
export type SESound =
  | 'card_play'
  | 'attack'
  | 'destroy'
  | 'scale_up'
  | 'use_ignition'
  | 'monetize'
  | 'turn_start'
  | 'battle_start'
  | 'victory'
  | 'defeat'
  | 'button'
  | 'match_found'
  | 'stamp'

/** getBGMUrl は BGM トラック名から音声ファイル URL を返します */
export function getBGMUrl(track: BGMTrack): string {
  return assetUrl(`/audio/bgm/${track}.mp3`)
}

/** getSEUrl は SE 名から音声ファイル URL を返します */
export function getSEUrl(sound: SESound): string {
  return assetUrl(`/audio/se/${sound}.mp3`)
}
