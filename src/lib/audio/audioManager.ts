import { Howl, Howler } from 'howler'
import { useSettingsStore } from '@/stores/settingsStore'
import { getBGMUrl, getSEUrl } from '@/lib/assets/audioUrl'
import type { BGMTrack, SESound } from '@/lib/assets/audioUrl'

export type { BGMTrack, SESound }

let currentBGM: Howl | null = null
let currentBGMTrack: BGMTrack | null = null

// SE のプリロードキャッシュ
const seCache = new Map<SESound, Howl>()

/** 指定した SE 群を事前にロードする */
export function preloadSE(sounds: SESound[]) {
  for (const sound of sounds) {
    if (seCache.has(sound)) continue
    const howl = new Howl({
      src: [getSEUrl(sound)],
      preload: true,
      volume: 0, // プリロード用 — 再生時に volume を設定
    })
    seCache.set(sound, howl)
  }
}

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
    src: [getBGMUrl(track)],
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

  const cached = seCache.get(sound)
  if (cached) {
    cached.volume(volume)
    cached.play()
    return
  }

  const se = new Howl({
    src: [getSEUrl(sound)],
    volume,
  })
  se.play()
  seCache.set(sound, se)
}

/** Mute/unmute all audio */
export function setMuted(muted: boolean) {
  Howler.mute(muted)
}
