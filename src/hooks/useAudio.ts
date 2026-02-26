import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { playBGM } from '@/lib/audio/audioManager'

/**
 * Hook that switches BGM based on the current route.
 * Place in a component inside BrowserRouter.
 */
export function useAudio() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname.startsWith('/battle/') && !pathname.includes('deck-select')) {
      playBGM('battle')
    } else if (pathname === '/battle/result') {
      playBGM('result')
    } else if (pathname === '/' || pathname.includes('title')) {
      playBGM('title')
    } else if (pathname.startsWith('/home') || pathname.startsWith('/cards') || pathname.startsWith('/decks') || pathname.startsWith('/shop') || pathname.startsWith('/settings')) {
      playBGM('home')
    }

    return () => {
      // Don't stop on unmount — let crossfade handle transitions
    }
  }, [pathname])
}
