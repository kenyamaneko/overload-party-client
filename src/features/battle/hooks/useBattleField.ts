import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/stores/gameStore'

/** useBattleField はバトルフィールドの状態とアクションを統合するフックです */
export function useBattleField() {
  const navigate = useNavigate()
  const gameState = useGameStore((s) => s.gameState)
  const gameOver = useGameStore((s) => s.gameOver)
  const currentGameId = useGameStore((s) => s.currentGameId)

  // ゲーム終了時にリザルト画面に遷移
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
    myField: gameState?.myView.field ?? null,
    opponentField: gameState?.oppView.field ?? null,
    myHand: gameState?.myView.hand ?? [],
    myBudget: gameState?.myView.budget ?? 0,
    myInsight: gameState?.myView.insightPool ?? 0,
    opponentBudget: gameState?.oppView.budget ?? 0,
    opponentInsight: gameState?.oppView.insightPool ?? 0,
    currentTurn: gameState?.currentTurn ?? 0,
    myRepoCount: gameState?.myView.repoCount ?? 0,
    myTrashCount: gameState?.myView.trashCount ?? 0,
    opponentRepoCount: gameState?.oppView.repoCount ?? 0,
    opponentTrashCount: gameState?.oppView.trashCount ?? 0,
    opponentHandCount: gameState?.oppView.handCount ?? 0,
  }
}
