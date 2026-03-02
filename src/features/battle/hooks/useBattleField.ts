import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/stores/gameStore'

export function useBattleField() {
  const navigate = useNavigate()
  const gameState = useGameStore((s) => s.gameState)
  const gameOver = useGameStore((s) => s.gameOver)
  const currentGameId = useGameStore((s) => s.currentGameId)

  // Navigate to result on game over
  useEffect(() => {
    if (gameOver) {
      navigate('/battle/result')
    }
  }, [gameOver, navigate])

  return {
    gameState,
    gameOver,
    currentGameId,
    isMyTurn: gameState?.isMyTurn ?? false,
    currentPhase: gameState?.currentPhase ?? null,
    myField: gameState?.my.field ?? null,
    opponentField: gameState?.opponent.field ?? null,
    myHand: gameState?.my.hand ?? [],
    myBudget: gameState?.my.budget ?? 0,
    myInsight: gameState?.my.insightPool ?? 0,
    opponentBudget: gameState?.opponent.budget ?? 0,
    opponentInsight: gameState?.opponent.insightPool ?? 0,
    currentTurn: gameState?.currentTurn ?? 0,
    myRepoCount: gameState?.my.repoCount ?? 0,
    myTrashCount: gameState?.my.trashCount ?? 0,
    opponentRepoCount: gameState?.opponent.repoCount ?? 0,
    opponentTrashCount: gameState?.opponent.trashCount ?? 0,
    opponentHandCount: gameState?.opponent.handCount ?? 0,
  }
}
