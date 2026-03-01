import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { ClientGameState } from '@/types/game'
import type { GameOverMessage, ActionRejectedMessage, ActionPerformedMessage } from '@/types/ws'

export interface GameState {
  currentGameId: string | null
  gameState: ClientGameState | null
  gameOver: GameOverMessage | null
  lastRejection: ActionRejectedMessage | null
  isInQueue: boolean
  actionQueue: ActionPerformedMessage[]
  pendingFinalState: ClientGameState | null

  setCurrentGameId: (gameId: string) => void
  updateGameState: (state: ClientGameState) => void
  setGameOver: (msg: GameOverMessage) => void
  setActionRejected: (msg: ActionRejectedMessage) => void
  clearRejection: () => void
  setInQueue: (inQueue: boolean) => void
  enqueueAction: (action: ActionPerformedMessage) => void
  dequeueAction: () => void
  setPendingFinalState: (state: ClientGameState) => void
  applyPendingState: () => void
  resetGame: () => void
}

export const useGameStore = create<GameState>()(
  devtools(
    (set, get) => ({
      currentGameId: null,
      gameState: null,
      gameOver: null,
      lastRejection: null,
      isInQueue: false,
      actionQueue: [],
      pendingFinalState: null,

      setCurrentGameId: (gameId) =>
        set({ currentGameId: gameId }, undefined, 'game/setGameId'),

      updateGameState: (state) =>
        set({ gameState: state }, undefined, 'game/updateState'),

      setGameOver: (msg) =>
        set({ gameOver: msg }, undefined, 'game/gameOver'),

      setActionRejected: (msg) =>
        set({ lastRejection: msg }, undefined, 'game/actionRejected'),

      clearRejection: () =>
        set({ lastRejection: null }, undefined, 'game/clearRejection'),

      setInQueue: (inQueue) =>
        set({ isInQueue: inQueue }, undefined, 'game/setInQueue'),

      enqueueAction: (action) =>
        set({ actionQueue: [...get().actionQueue, action] }, undefined, 'game/enqueueAction'),

      dequeueAction: () =>
        set({ actionQueue: get().actionQueue.slice(1) }, undefined, 'game/dequeueAction'),

      setPendingFinalState: (state) =>
        set({ pendingFinalState: state }, undefined, 'game/setPendingFinal'),

      applyPendingState: () => {
        const pending = get().pendingFinalState
        if (pending) {
          set({ gameState: pending, pendingFinalState: null }, undefined, 'game/applyPending')
        }
      },

      resetGame: () =>
        set(
          {
            currentGameId: null, gameState: null, gameOver: null,
            lastRejection: null, isInQueue: false,
            actionQueue: [], pendingFinalState: null,
          },
          undefined,
          'game/reset',
        ),
    }),
    { name: 'GameStore' },
  ),
)
