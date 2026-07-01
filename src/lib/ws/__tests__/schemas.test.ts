import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { ClientGameState, DeployedResource } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'
import { handleWSMessage } from '@/lib/ws/messageHandler'

// 音声は外部境界なのでスタブ化し、受信パスの状態反映だけを切り出して検証する。
vi.mock('@/lib/audio/audioManager', () => ({
  playSE: vi.fn(),
}))

/**
 * 占有スロット 1 つ分の DeployedResource を生成する。
 * @param instanceID - 盤面インスタンスの識別子
 * @param cardID - ダミーカード ID (TST-XXXX 形式)
 * @returns 占有スロットを表す DeployedResource
 */
function makeResource(instanceID: string, cardID: string): DeployedResource {
  return {
    instanceID,
    cardID,
    artNo: 0,
    rank: 'small',
    instanceFamily: '',
    faceUp: true,
    deployingTurnsLeft: 0,
    currentAV: 500,
    maxAV: 500,
    currentTP: 0,
    maxTP: 0,
    currentYield: 0,
    maxYield: 0,
    damage: 0,
    temporaryEffects: [],
    monetizedAmount: 0,
    hasAttacked: false,
    effectUsedThisTurn: false,
    effectUsedThisGame: false,
    deployedOnTurn: 1,
    deployOrder: 1,
    elasticBonus: 0,
    lastAttackTurn: 0,
  }
}

/**
 * フロント先頭スロットのみ占有し、対戦相手は手札枚数のみ公開する
 * 現実的な game_state ペイロードを生成する。
 * @returns 盤面と対戦相手隠蔽を含む ClientGameState
 */
function makeServerGameState(): ClientGameState {
  return {
    gameID: 'TST-GAME-0001',
    currentTurn: 3,
    currentPhase: 'main',
    activePlayer: 1,
    isMyTurn: true,
    turnStartedAt: '2026-01-01T00:00:00Z',
    myView: {
      playerNum: 1,
      budget: 5000,
      insightPool: 0,
      timeBank: 480,
      field: {
        frontend: [makeResource('f0', 'TST-0101'), null, null],
        backend: [null, null, null],
        support: [null, null, null],
      },
      hand: [{ instanceID: 'h1', cardID: 'TST-0001', artNo: 0 }],
      repoCount: 25,
      trashCount: 0,
      trash: [],
    },
    oppView: {
      playerNum: 2,
      budget: 5000,
      insightPool: 0,
      timeBank: 480,
      field: {
        frontend: [null, null, null],
        backend: [null, null, null],
        support: [null, null, null],
      },
      handCount: 5,
      repoCount: 25,
      trashCount: 0,
      trash: [],
    },
    player1Summary: { name: 'P1', level: 1 },
    player2Summary: { name: 'P2', level: 1 },
  }
}

describe('game_state 受信パス', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
    vi.clearAllMocks()
  })

  it('占有スロットと空きスロットの位置を保ったまま盤面がストアへ反映される', () => {
    handleWSMessage({ type: 'game_state', data: makeServerGameState() })

    const frontend = useGameStore.getState().gameState?.myView.field.frontend
    expect(frontend?.[0]?.instanceID).toBe('f0')
    expect(frontend?.[1]).toBeNull()
    expect(frontend?.[2]).toBeNull()
  })

  it('対戦相手ビューは手札枚数のみ公開した状態でストアへ反映される', () => {
    handleWSMessage({ type: 'game_state', data: makeServerGameState() })

    const oppView = useGameStore.getState().gameState?.oppView
    expect(oppView?.handCount).toBe(5)
    expect((oppView as Record<string, unknown>).hand).toBeUndefined()
  })
})
