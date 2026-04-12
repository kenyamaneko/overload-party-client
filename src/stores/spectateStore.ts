import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { ClientGameState } from '@/types/game'

export interface SpectateGameInfo {
  gameId: string
  player1Id: string
  player2Id: string
  startedAt: string
}

export interface SpectateStampEvent {
  gameId: string
  spectatorId: string
  stampNo: number
}

export interface SpectateState {
  isSpectating: boolean
  spectatingGameId: string | null
  player1Id: string | null
  player2Id: string | null
  gameState: ClientGameState | null
  gameOver: { winnerNum: number; winReason: string } | null
  activeStamp: SpectateStampEvent | null

  /** needsWS を true にするだけの軽量メソッド。接続確立後に startSpectating で上書きされる。 */
  requestSpectating: (gameId: string) => void
  startSpectating: (gameId: string, player1Id: string, player2Id: string) => void
  stopSpectating: () => void
  updateGameState: (state: ClientGameState) => void
  setGameOver: (winnerNum: number, winReason: string) => void
  setActiveStamp: (stamp: SpectateStampEvent | null) => void
  reset: () => void
}

const initialState = {
  isSpectating: false,
  spectatingGameId: null,
  player1Id: null,
  player2Id: null,
  gameState: null,
  gameOver: null,
  activeStamp: null,
}

/** useSpectateStore は観戦状態を管理するストアです */
export const useSpectateStore = create<SpectateState>()(
  devtools(
    (set) => ({
      ...initialState,

      requestSpectating: (gameId) =>
        set(
          { isSpectating: true, spectatingGameId: gameId },
          undefined,
          'spectate/requestSpectating',
        ),

      startSpectating: (gameId, player1Id, player2Id) =>
        set(
          { isSpectating: true, spectatingGameId: gameId, player1Id, player2Id, gameOver: null },
          undefined,
          'spectate/startSpectating',
        ),

      stopSpectating: () =>
        set({ ...initialState }, undefined, 'spectate/stopSpectating'),

      updateGameState: (state) =>
        set({ gameState: state }, undefined, 'spectate/updateGameState'),

      setGameOver: (winnerNum, winReason) =>
        set({ gameOver: { winnerNum, winReason } }, undefined, 'spectate/gameOver'),

      setActiveStamp: (stamp) =>
        set({ activeStamp: stamp }, undefined, 'spectate/setActiveStamp'),

      reset: () =>
        set({ ...initialState }, undefined, 'spectate/reset'),
    }),
    { name: 'SpectateStore' },
  ),
)
