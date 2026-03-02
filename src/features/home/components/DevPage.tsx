import { useAuthStore } from '@/stores/authStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { useGameStore } from '@/stores/gameStore'
import { mockStates } from '@/test/mocks/mockGameState'

export function DevPage() {
  const auth = useAuthStore()
  const connection = useConnectionStore()
  const game = useGameStore()

  return (
    <div className="min-h-screen bg-op-bg-dark text-op-text p-6 font-mono text-sm">
      <h1 className="text-2xl font-bold text-op-primary mb-6">
        Overload Party - Dev Dashboard
      </h1>

      <section className="mb-6">
        <h2 className="text-lg font-semibold text-op-primary mb-2">Auth Store</h2>
        <pre className="bg-op-bg-darker p-4 rounded overflow-auto max-h-48">
          {JSON.stringify(
            {
              uid: auth.uid,
              isAuthenticated: auth.isAuthenticated,
              isLoading: auth.isLoading,
              displayName: auth.displayName,
            },
            null,
            2,
          )}
        </pre>
      </section>

      <section className="mb-6">
        <h2 className="text-lg font-semibold text-op-primary mb-2">Connection Store</h2>
        <pre className="bg-op-bg-darker p-4 rounded overflow-auto max-h-48">
          {JSON.stringify(
            {
              status: connection.status,
              reconnectAttempt: connection.reconnectAttempt,
              lastError: connection.lastError,
            },
            null,
            2,
          )}
        </pre>
      </section>

      <section className="mb-6">
        <h2 className="text-lg font-semibold text-op-primary mb-2">Game Store</h2>
        <pre className="bg-op-bg-darker p-4 rounded overflow-auto max-h-96">
          {JSON.stringify(
            {
              currentGameId: game.currentGameId,
              isInQueue: game.isInQueue,
              phase: game.gameState?.currentPhase ?? null,
              turn: game.gameState?.currentTurn ?? null,
              isMyTurn: game.gameState?.isMyTurn ?? null,
              myBudget: game.gameState?.my.budget ?? null,
              myInsight: game.gameState?.my.insightPool ?? null,
              gameOver: game.gameOver,
              lastRejection: game.lastRejection,
            },
            null,
            2,
          )}
        </pre>
      </section>

      <section className="mb-6">
        <h2 className="text-lg font-semibold text-op-primary mb-2">Mock Injection</h2>
        <div className="flex gap-2 flex-wrap">
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
            onClick={() => game.updateGameState(mockStates.selectingPhase())}
          >
            Selecting Phase
          </button>
          <button
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
            onClick={() => game.updateGameState(mockStates.mainPhaseMyTurn())}
          >
            Main Phase (My Turn)
          </button>
          <button
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
            onClick={() => game.updateGameState(mockStates.battlePhaseMyTurn())}
          >
            Battle Phase (My Turn)
          </button>
          <button
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
            onClick={() => game.resetGame()}
          >
            Reset Game
          </button>
        </div>
      </section>

      {game.gameState && (
        <section className="mb-6">
          <h2 className="text-lg font-semibold text-op-primary mb-2">Full Game State</h2>
          <pre className="bg-op-bg-darker p-4 rounded overflow-auto max-h-[600px] text-xs">
            {JSON.stringify(game.gameState, null, 2)}
          </pre>
        </section>
      )}
    </div>
  )
}
