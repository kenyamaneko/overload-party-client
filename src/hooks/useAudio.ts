import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { playBGM, stopBGM, preloadSE } from '@/lib/audio/audioManager'
import type { SESound } from '@/lib/audio/audioManager'

const BATTLE_SE: SESound[] = [
  'card_play', 'attack', 'destroy', 'scale_up',
  'activate_effect', 'monetize', 'turn_start', 'battle_start',
]

/**
 * Hook that switches BGM based on the current route
 * and preloads SE for upcoming scenes.
 * Place in a component inside BrowserRouter.
 */
export function useAudio() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname === '/battle/result') {
      playBGM('result')
    } else if (pathname.startsWith('/battle/') && !pathname.includes('deck-select') && !pathname.includes('npc-faction')) {
      playBGM('battle')
    } else if (pathname === '/' || pathname.includes('title')) {
      playBGM('title')
    } else if (
      pathname.startsWith('/home') ||
      pathname.startsWith('/cards') ||
      pathname.startsWith('/decks') ||
      pathname.startsWith('/shop') ||
      pathname.startsWith('/settings')
    ) {
      playBGM('home')
    } else if (pathname === '/matchmaking') {
      // マッチング中にバトルSEをプリロード
      preloadSE(BATTLE_SE)
    }
  }, [pathname])

  // アプリ非表示時にBGMを停止
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        stopBGM()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])
}
