import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { BattleResultPage } from '../BattleResultPage'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'
import type { ClientGameState } from '@/types/game'
import jaResult from '@/i18n/locales/ja/result.json'
import enResult from '@/i18n/locales/en/result.json'

// 翻訳の文言変更でテストが壊れないよう、react-i18next はキーをそのまま返す
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}))

function makeGameState(myPlayerNum: 1 | 2): ClientGameState {
  const oppPlayerNum = myPlayerNum === 1 ? 2 : 1
  const emptyField = {
    frontend: [null, null, null],
    backend: [null, null, null],
    support: [null, null, null],
  }
  return {
    gameID: 'game-abc',
    currentTurn: 1,
    currentPhase: 'main',
    activePlayer: myPlayerNum,
    isMyTurn: true,
    turnStartedAt: '2026-01-01T00:00:00Z',
    myView: {
      playerNum: myPlayerNum,
      budget: 5000,
      insightPool: 0,
      timeBank: 480,
      field: emptyField,
      hand: [],
      repoCount: 23,
      trashCount: 0,
      trash: [],
    },
    oppView: {
      playerNum: oppPlayerNum,
      budget: 5000,
      insightPool: 0,
      timeBank: 480,
      field: emptyField,
      handCount: 5,
      repoCount: 23,
      trashCount: 0,
      trash: [],
    },
    player1Summary: { name: 'P1', level: 1 },
    player2Summary: { name: 'P2', level: 1 },
  }
}

function renderResultPage() {
  return render(<BattleResultPage />, { wrapper: MemoryRouter })
}

describe('バトル結果画面の表示', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
    useBattleStore.getState().reset()
  })

  describe('勝者がいるとき', () => {
    it('自分が勝者のとき、victoryの見出しが表示される', () => {
      useGameStore.getState().updateGameState(makeGameState(1))
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 1, win_reason: 'budget_zero' })

      renderResultPage()

      expect(screen.getByRole('heading', { name: 'victory' })).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'defeat' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'draw' })).not.toBeInTheDocument()
    })

    it('相手が勝者のとき、defeatの見出しが表示される', () => {
      useGameStore.getState().updateGameState(makeGameState(1))
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 2, win_reason: 'budget_zero' })

      renderResultPage()

      expect(screen.getByRole('heading', { name: 'defeat' })).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'victory' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'draw' })).not.toBeInTheDocument()
    })
  })

  describe('バトル結果をまだ受け取っていないとき', () => {
    it('勝敗の見出しは表示されない', () => {
      useGameStore.getState().updateGameState(makeGameState(1))

      renderResultPage()

      expect(screen.queryByRole('heading', { name: 'victory' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'defeat' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'draw' })).not.toBeInTheDocument()
    })
  })

  describe('勝者がいない (引き分けの) とき', () => {
    it.each([
      { myPlayerNum: 1 as const },
      { myPlayerNum: 2 as const },
    ])('自分のプレイヤー番号が$myPlayerNumでも、drawの見出しが表示される', ({ myPlayerNum }) => {
      useGameStore.getState().updateGameState(makeGameState(myPlayerNum))
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 0, win_reason: 'draw' })

      renderResultPage()

      expect(screen.getByRole('heading', { name: 'draw' })).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'victory' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'defeat' })).not.toBeInTheDocument()
    })

    it.each([
      { winReason: 'draw' },
      { winReason: 'disconnect' },
    ])('決着理由が$winReasonの引き分けでも、drawの見出しが表示される', ({ winReason }) => {
      useGameStore.getState().updateGameState(makeGameState(1))
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 0, win_reason: winReason })

      renderResultPage()

      expect(screen.getByRole('heading', { name: 'draw' })).toBeInTheDocument()
    })
  })

  it('draw の翻訳キーが日本語・英語の両ロケールに定義されている', () => {
    expect(jaResult.draw).toBeTruthy()
    expect(enResult.draw).toBeTruthy()
  })
})
