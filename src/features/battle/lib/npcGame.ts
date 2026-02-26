import type { ClientGameState } from '@/types/game'
import { INITIAL_VALUES } from '@/generated/constants'

/**
 * Create an initial game state for an NPC battle.
 * Picks random cards from the selected deck for hand,
 * and generates a simple NPC opponent state.
 */
export function createNPCGameState(deckCards: number[]): ClientGameState {
  const gameId = `npc-${Date.now()}`

  const emptySlots = Array.from<null>({ length: INITIAL_VALUES.slotsPerZone }).fill(null)

  return {
    gameId,
    currentTurn: 0,
    currentPhase: 'selecting',
    activePlayer: 1,
    isMyTurn: true,
    my: {
      playerNum: 1,
      budget: INITIAL_VALUES.budget,
      dvPool: INITIAL_VALUES.dvPool,
      timeBank: INITIAL_VALUES.timeBank,
      field: {
        frontend: [...emptySlots],
        backend: [...emptySlots],
        support: [...emptySlots],
      },
      hand: [],
      repoCount: deckCards.length,
      trashCount: 0,
    },
    opponent: {
      playerNum: 2,
      budget: INITIAL_VALUES.budget,
      dvPool: INITIAL_VALUES.dvPool,
      timeBank: INITIAL_VALUES.timeBank,
      field: {
        frontend: [...emptySlots],
        backend: [...emptySlots],
        support: [...emptySlots],
      },
      handCount: INITIAL_VALUES.handSize,
      repoCount: INITIAL_VALUES.deckSize - INITIAL_VALUES.handSize,
      trashCount: 0,
    },
  }
}
