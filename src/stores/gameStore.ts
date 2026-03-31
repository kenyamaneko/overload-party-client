import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { ClientGameState, TurnControls } from '@/types/game'
import type { GameOverMessage, ActionRejectedMessage, ActionPerformedMessage } from '@/types/ws'

export interface GameState {
  currentGameId: string | null
  gameState: ClientGameState | null
  turnControls: TurnControls | null
  gameOver: GameOverMessage | null
  lastRejection: ActionRejectedMessage | null
  isInQueue: boolean
  isPreparingBattle: boolean
  actionQueue: ActionPerformedMessage[]
  pendingFinalState: ClientGameState | null
  opponentDisconnected: boolean

  setCurrentGameId: (gameId: string) => void
  updateGameState: (state: ClientGameState) => void
  setTurnControls: (tc: TurnControls) => void
  setGameOver: (msg: GameOverMessage) => void
  setActionRejected: (msg: ActionRejectedMessage) => void
  clearRejection: () => void
  setInQueue: (inQueue: boolean) => void
  setOpponentDisconnected: (disconnected: boolean) => void
  setPreparingBattle: (preparing: boolean) => void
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
      turnControls: null,
      gameOver: null,
      lastRejection: null,
      isInQueue: false,
      isPreparingBattle: false,
      actionQueue: [],
      pendingFinalState: null,
      opponentDisconnected: false,

      setCurrentGameId: (gameId) =>
        set({ currentGameId: gameId, isPreparingBattle: false }, undefined, 'game/setGameId'),

      updateGameState: (state) =>
        set({ gameState: state }, undefined, 'game/updateState'),

      setTurnControls: (tc) =>
        set({ turnControls: tc }, undefined, 'game/setTurnControls'),

      setGameOver: (msg) =>
        set({ gameOver: msg }, undefined, 'game/gameOver'),

      setActionRejected: (msg) =>
        set({ lastRejection: msg }, undefined, 'game/actionRejected'),

      clearRejection: () =>
        set({ lastRejection: null }, undefined, 'game/clearRejection'),

      setInQueue: (inQueue) =>
        set({ isInQueue: inQueue }, undefined, 'game/setInQueue'),

      setOpponentDisconnected: (disconnected) =>
        set({ opponentDisconnected: disconnected }, undefined, 'game/setOpponentDisconnected'),

      setPreparingBattle: (preparing) =>
        set({ isPreparingBattle: preparing }, undefined, 'game/setPreparingBattle'),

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
            currentGameId: null, gameState: null, turnControls: null, gameOver: null,
            lastRejection: null, isInQueue: false, isPreparingBattle: false,
            actionQueue: [], pendingFinalState: null, opponentDisconnected: false,
          },
          undefined,
          'game/reset',
        ),
    }),
    { name: 'GameStore' },
  ),
)
