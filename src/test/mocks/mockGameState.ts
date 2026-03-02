import type {
  ClientGameState,
  ResourceInstance,
  SupportInstance,
  OpponentView,
  OpponentField,
  HandCard,
} from '@/types/game'

function makeHandCard(instanceId: string, cardId: number): HandCard {
  return { instanceId, cardId }
}

function makeResource(
  id: string,
  cardId: number,
  rank: 'small' | 'medium' | 'large',
  curAV: number,
  maxAV: number,
  curTP: number,
  maxTP: number,
  curDV: number,
  maxDV: number,
  damage: number,
): ResourceInstance {
  return {
    instanceId: id,
    cardId,
    rank,
    instanceFamily: rank === 'small' ? '' : 'M',
    currentAV: curAV,
    maxAV,
    currentTP: curTP,
    maxTP,
    currentYield: curDV,
    maxYield: maxDV,
    damage,
    attachments: [],
    temporaryEffects: [],
    monetizedAmount: 0,
    hasAttacked: false,
    effectUsedThisTurn: false,
    deployedOnTurn: 1,
    deployOrder: 1,
  }
}

function makeSupport(id: string, cardId: number, faceDown: boolean): SupportInstance {
  return { instanceId: id, cardId, faceDown, deployOrder: 1, effectUsedThisTurn: false }
}

function makeOpponent(hasField: boolean): OpponentView {
  const field: OpponentField = hasField
    ? {
        frontend: [makeResource('of0', 150, 'small', 600, 600, 0, 0, 0, 0, 250), null, null],
        backend: [makeResource('ob0', 260, 'small', 350, 350, 180, 180, 120, 120, 0), null, null],
        support: [{ instanceId: 'os0', cardId: 0, faceDown: true }, null, null],
      }
    : { frontend: [null, null, null], backend: [null, null, null], support: [null, null, null] }

  return {
    playerNum: 2,
    budget: 8000,
    insightPool: 600,
    timeBank: 270,
    field,
    handCount: 3,
    repoCount: 22,
    trashCount: 1,
  }
}

export const mockStates = {
  selectingPhase(): ClientGameState {
    return {
      gameId: 'mock-game-001',
      currentTurn: 0,
      currentPhase: 'selecting',
      activePlayer: 1,
      isMyTurn: true,
      my: {
        playerNum: 1,
        budget: 5000,
        insightPool: 0,
        timeBank: 480,
        field: { frontend: [null, null, null], backend: [null, null, null], support: [null, null, null] },
        hand: [
          makeHandCard('h1', 101),
          makeHandCard('h2', 205),
          makeHandCard('h3', 302),
          makeHandCard('h4', 110),
          makeHandCard('h5', 220),
        ],
        repoCount: 23,
        trashCount: 0,
      },
      opponent: makeOpponent(false),
    }
  },

  mainPhaseMyTurn(): ClientGameState {
    return {
      gameId: 'mock-game-001',
      currentTurn: 3,
      currentPhase: 'main',
      activePlayer: 1,
      isMyTurn: true,
      my: {
        playerNum: 1,
        budget: 7500,
        insightPool: 1200,
        timeBank: 245,
        field: {
          frontend: [
            makeResource('f0', 101, 'small', 500, 500, 0, 0, 0, 0, 200),
            makeResource('f1', 110, 'medium', 1200, 1200, 0, 0, 0, 0, 350),
            null,
          ],
          backend: [makeResource('b0', 205, 'small', 300, 300, 200, 200, 100, 100, 0), null, null],
          support: [makeSupport('s0', 302, false), null, null],
        },
        hand: [
          makeHandCard('h1', 115),
          makeHandCard('h2', 210),
          makeHandCard('h3', 310),
          makeHandCard('h4', 120),
        ],
        repoCount: 21,
        trashCount: 2,
      },
      opponent: makeOpponent(true),
    }
  },

  battlePhaseMyTurn(): ClientGameState {
    return {
      gameId: 'mock-game-001',
      currentTurn: 3,
      currentPhase: 'battle',
      activePlayer: 1,
      isMyTurn: true,
      my: {
        playerNum: 1,
        budget: 7500,
        insightPool: 800,
        timeBank: 200,
        field: {
          frontend: [
            makeResource('f0', 101, 'small', 500, 500, 700, 700, 0, 0, 0),
            makeResource('f1', 110, 'medium', 1200, 1200, 1400, 1400, 0, 0, 0),
            null,
          ],
          backend: [makeResource('b0', 205, 'small', 300, 300, 0, 0, 100, 100, 0), null, null],
          support: [makeSupport('s0', 302, false), null, null],
        },
        hand: [makeHandCard('h1', 115), makeHandCard('h2', 210)],
        repoCount: 21,
        trashCount: 2,
      },
      opponent: makeOpponent(true),
    }
  },
}
