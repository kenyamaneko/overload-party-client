import { useContext } from 'react'
import GameSizeContext from '@/contexts/GameSizeContext'

/** Returns the current game area width in px */
export function useGW(): number {
  return useContext(GameSizeContext)
}
