import type {
  ClientGameState,
  DeployedResource,
  DeployedSupport,
  OpponentView,
  OpponentField,
  UndeployedCard,
} from '@/types/game'

function makeHandCard(instanceID: string, cardID: string): UndeployedCard {
  return { instanceID, cardID, artNo: 0 }
}

function makeResource(
  id: string,
  cardID: string,
  rank: 'small' | 'medium' | 'large',
  curAV: number,
  maxAV: number,
  curTP: number,
  maxTP: number,
  curDV: number,
  maxDV: number,
  damage: number,
): DeployedResource {
  return {
    instanceID: id,
    cardID,
    artNo: 0,
    rank,
    instanceFamily: rank === 'small' ? '' : 'M',
    currentAV: curAV,
    maxAV,
    currentTP: curTP,
    maxTP,
    currentYield: curDV,
    maxYield: maxDV,
    damage,
    temporaryEffects: [],
    monetizedAmount: 0,
    hasAttacked: false,
    effectUsedThisTurn: false,
    deployedOnTurn: 1,
    deployOrder: 1,
    faceUp: true,
    elasticBonus: 0,
    deployingTurnsLeft: 0,
    effectUsedThisGame: false,
    lastAttackTurn: 0,
  }
}

function makeSupport(id: string, cardID: string, faceUp: boolean): DeployedSupport {
  return { instanceID: id, cardID, artNo: 0, faceUp, deployOrder: 1, effectUsedThisTurn: false, deployingTurnsLeft: 0, effectUsedThisGame: false }
}

function makeOpponent(hasField: boolean): OpponentView {
  const field: OpponentField = hasField
    ? {
        frontend: [makeResource('of0', 'TK-0150', 'small', 600, 600, 0, 0, 0, 0, 250), null, null],
        backend: [makeResource('ob0', 'TK-0260', 'small', 350, 350, 180, 180, 120, 120, 0), null, null],
        support: [{ instanceID: 'os0', cardID: 'TK-0300', artNo: 0, faceDown: true, peeked: false }, null, null],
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
    trash: [],
  }
}

export const mockStates = {
  mainPhaseMyTurn(): ClientGameState {
    return {
      gameID: 'mock-game-001',
      currentTurn: 3,
      currentPhase: 'main',
      activePlayer: 1,
      isMyTurn: true,
      turnStartedAt: '2026-01-01T00:00:00Z',
      myView: {
        playerNum: 1,
        budget: 7500,
        insightPool: 1200,
        timeBank: 245,
        field: {
          frontend: [
            makeResource('f0', 'SH-0101', 'small', 500, 500, 0, 0, 0, 0, 200),
            makeResource('f1', 'SH-0110', 'medium', 1200, 1200, 0, 0, 0, 0, 350),
            null,
          ],
          backend: [makeResource('b0', 'TK-0205', 'small', 300, 300, 200, 200, 100, 100, 0), null, null],
          support: [makeSupport('s0', 'SH-0302', false), null, null],
        },
        hand: [
          makeHandCard('h1', 'SH-0115'),
          makeHandCard('h2', 'TK-0210'),
          makeHandCard('h3', 'NT-0310'),
          makeHandCard('h4', 'SH-0120'),
        ],
        repoCount: 21,
        trashCount: 2,
        trash: [],
      },
      oppView: makeOpponent(true),
      player1Summary: { name: 'P1', level: 1 },
      player2Summary: { name: 'P2', level: 1 },
    }
  },

  battlePhaseMyTurn(): ClientGameState {
    return {
      gameID: 'mock-game-001',
      currentTurn: 3,
      currentPhase: 'battle',
      activePlayer: 1,
      isMyTurn: true,
      turnStartedAt: '2026-01-01T00:00:00Z',
      myView: {
        playerNum: 1,
        budget: 7500,
        insightPool: 800,
        timeBank: 200,
        field: {
          frontend: [
            makeResource('f0', 'SH-0101', 'small', 500, 500, 700, 700, 0, 0, 0),
            makeResource('f1', 'SH-0110', 'medium', 1200, 1200, 1400, 1400, 0, 0, 0),
            null,
          ],
          backend: [makeResource('b0', 'TK-0205', 'small', 300, 300, 0, 0, 100, 100, 0), null, null],
          support: [makeSupport('s0', 'SH-0302', false), null, null],
        },
        hand: [makeHandCard('h1', 'SH-0115'), makeHandCard('h2', 'TK-0210')],
        repoCount: 21,
        trashCount: 2,
        trash: [],
      },
      oppView: makeOpponent(true),
      player1Summary: { name: 'P1', level: 1 },
      player2Summary: { name: 'P2', level: 1 },
    }
  },
}
