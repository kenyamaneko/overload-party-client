import { useContext } from 'react'
import GameSizeContext from '@/contexts/GameSizeContext'

/** 現在のゲーム画面幅（px）を返します */
export function useGW(): number {
  return useContext(GameSizeContext)
}
