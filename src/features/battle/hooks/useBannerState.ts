import { useState } from 'react'

export interface BattleStartInfo {
  myName: string
  myLevel: number
  opponentName: string
  opponentLevel: number | null
  matchType: string
}

export interface TurnBannerInfo {
  isMyTurn: boolean
  turn: number
}

export function useBannerState() {
  const [battleStart, setBattleStart] = useState<BattleStartInfo | null>(null)
  const [turnBanner, setTurnBanner] = useState<TurnBannerInfo | null>(null)

  return {
    battleStart,
    setBattleStart,
    turnBanner,
    setTurnBanner,
  }
}
