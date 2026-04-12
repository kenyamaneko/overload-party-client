import { useState } from 'react'

/** BattleStartInfo はバトル開始バナーの表示情報です */
export interface BattleStartInfo {
  myName: string
  myLevel: number
  opponentName: string
  opponentLevel: number | null
  matchType: string
}

/** TurnBannerInfo はターンバナーの表示情報です */
export interface TurnBannerInfo {
  isMyTurn: boolean
  turn: number
}

/** useBannerState はバナー表示状態を管理するフックです */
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
