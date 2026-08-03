import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'
import { getBattleOutcome, type BattleOutcome } from '@/lib/battle/battleOutcome'

/** useBattleResult はバトル結果画面のデータを管理するフックです */
export function useBattleResult() {
  const navigate = useNavigate()
  const gameOver = useGameStore((s) => s.gameOver)
  const gameState = useGameStore((s) => s.gameState)
  const resetGame = useGameStore((s) => s.resetGame)
  const battleReset = useBattleStore((s) => s.reset)

  const myPlayerNum = gameState?.myView.playerNum
  const outcome: BattleOutcome | null = gameOver && myPlayerNum !== undefined
    ? getBattleOutcome(gameOver.winning_player_num, myPlayerNum)
    : null

  const goHome = useCallback(() => {
    resetGame()
    battleReset()
    navigate('/home')
  }, [resetGame, battleReset, navigate])

  const rematch = useCallback(() => {
    resetGame()
    navigate('/battle')
  }, [resetGame, navigate])

  return {
    outcome,
    winReason: gameOver?.win_reason ?? '',
    goHome,
    rematch,
  }
}
