import { useCallback } from 'react'
import { playSE } from '@/lib/audio/audioManager'
import type { SESound } from '@/lib/audio/audioManager'

/**
 * Returns an onClick wrapper that plays a SE before calling the original handler.
 * Usage: <button onClick={withSE(handleClick)}>
 */
export function useButtonSE(sound: SESound = 'button') {
  const withSE = useCallback(
    <T extends (...args: never[]) => void>(handler?: T) => {
      return (...args: Parameters<T>) => {
        playSE(sound)
        handler?.(...args)
      }
    },
    [sound],
  )

  return { withSE }
}
