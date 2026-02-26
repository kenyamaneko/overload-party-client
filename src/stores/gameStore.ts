import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { ClientGameState } from '@/types/game'
import type { GameOverMessage, ActionRejectedMessage } from '@/types/ws'

export interface GameState {
  currentGameId: string | null
  gameState: ClientGameState | null
  gameOver: GameOverMessage | null
  lastRejection: ActionRejectedMessage | null
  isInQueue: boolean

  setCurrentGameId: (gameId: string) => void
  updateGameState: (state: ClientGameState) => void
  setGameOver: (msg: GameOverMessage) => void
  setActionRejected: (msg: ActionRejectedMessage) => void
  clearRejection: () => void
  setInQueue: (inQueue: boolean) => void
  resetGame: () => void
}

export const useGameStore = create<GameState>()(
  devtools(
    (set) => ({
      currentGameId: null,
      gameState: null,
      gameOver: null,
      lastRejection: null,
      isInQueue: false,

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

      resetGame: () =>
        set(
          { currentGameId: null, gameState: null, gameOver: null, lastRejection: null, isInQueue: false },
          undefined,
          'game/reset',
        ),
    }),
    { name: 'GameStore' },
  ),
)
