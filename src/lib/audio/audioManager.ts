import { Howl, Howler } from 'howler'
import { useSettingsStore } from '@/stores/settingsStore'

type BGMTrack = 'title' | 'home' | 'battle' | 'result'
type SESound = 'card_play' | 'attack' | 'destroy' | 'button' | 'level_up' | 'victory' | 'defeat'

// BGM sources (placeholder paths — replace with actual assets)
const bgmSources: Record<BGMTrack, string> = {
  title: '/audio/bgm/title.mp3',
  home: '/audio/bgm/home.mp3',
  battle: '/audio/bgm/battle.mp3',
  result: '/audio/bgm/result.mp3',
}

// SE sources
const seSources: Record<SESound, string> = {
  card_play: '/audio/se/card_play.mp3',
  attack: '/audio/se/attack.mp3',
  destroy: '/audio/se/destroy.mp3',
  button: '/audio/se/button.mp3',
  level_up: '/audio/se/level_up.mp3',
  victory: '/audio/se/victory.mp3',
  defeat: '/audio/se/defeat.mp3',
}

let currentBGM: Howl | null = null
let currentBGMTrack: BGMTrack | null = null

/** Play BGM with crossfade */
export function playBGM(track: BGMTrack) {
  if (currentBGMTrack === track && currentBGM?.playing()) return

  const volume = useSettingsStore.getState().bgmVolume

  // Fade out current
  if (currentBGM) {
    const old = currentBGM
    old.fade(volume, 0, 500)
    setTimeout(() => old.unload(), 600)
  }

  const bgm = new Howl({
    src: [bgmSources[track]],
    loop: true,
    volume: 0,
    html5: true,
  })

  bgm.play()
  bgm.fade(0, volume, 500)

  currentBGM = bgm
  currentBGMTrack = track
}

/** Stop current BGM */
export function stopBGM() {
  if (currentBGM) {
    currentBGM.fade(currentBGM.volume() as number, 0, 300)
    setTimeout(() => {
      currentBGM?.unload()
      currentBGM = null
      currentBGMTrack = null
    }, 400)
  }
}

/** Update BGM volume in real time */
export function setBGMVolume(volume: number) {
  if (currentBGM) {
    currentBGM.volume(volume)
  }
}

/** Play a one-shot SE */
export function playSE(sound: SESound) {
  const volume = useSettingsStore.getState().seVolume
  const se = new Howl({
    src: [seSources[sound]],
    volume,
  })
  se.play()
}

/** Set global SE volume (handled per-sound via settingsStore) */
export function setSEVolume(_volume: number) {
  // Volume is read from settingsStore at play time
}

/** Mute/unmute all audio */
export function setMuted(muted: boolean) {
  Howler.mute(muted)
}
