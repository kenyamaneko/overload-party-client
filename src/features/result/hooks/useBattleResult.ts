import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'

/** useBattleResult はバトル結果画面のデータを管理するフックです */
export function useBattleResult() {
  const navigate = useNavigate()
  const gameOver = useGameStore((s) => s.gameOver)
  const gameState = useGameStore((s) => s.gameState)
  const resetGame = useGameStore((s) => s.resetGame)
  const battleReset = useBattleStore((s) => s.reset)

  const myPlayerNum = gameState?.myView.playerNum ?? 0
  const isVictory = gameOver ? gameOver.winning_player_num === myPlayerNum : false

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
    gameOver,
    isVictory,
    winReason: gameOver?.win_reason ?? '',
    goHome,
    rematch,
  }
}
