import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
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

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, transition: _transition, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
    button: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, transition: _transition, whileTap: _whileTap, ...rest } = props
      return <button {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>{children}</button>
    },
  },
}))

// レベルアップ確認は player API を 2 秒後に叩く別軸の関心事 (useLevelUpCheck) のため、
// このテストの実行時間内では発火しない。
vi.mock('@/stores/playerStore', () => ({
  usePlayerStore: { getState: () => ({ player: { level: 1 } }) },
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
  return render(
    <MemoryRouter initialEntries={['/battle/result']}>
      <Routes>
        <Route path="/battle/result" element={<BattleResultPage />} />
        <Route path="/home" element={<div data-testid="home-screen" />} />
        <Route path="/battle" element={<div data-testid="battle-select-screen" />} />
      </Routes>
    </MemoryRouter>,
  )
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

    it('相手が勝者のとき、決着理由がそのまま表示される', () => {
      useGameStore.getState().updateGameState(makeGameState(1))
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 2, win_reason: 'repository_out' })

      renderResultPage()

      expect(screen.getByText('repository_out')).toBeInTheDocument()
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

  describe('自分のプレイヤー番号が分からないとき', () => {
    it('自分が勝者でも敗北の見出しは表示されず、勝敗の見出しが出ない', () => {
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 1, win_reason: 'budget_zero' })

      renderResultPage()

      expect(screen.queryByRole('heading', { name: 'defeat' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'victory' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'draw' })).not.toBeInTheDocument()
    })

    it('決着理由はそのまま表示される', () => {
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 1, win_reason: 'repository_out' })

      renderResultPage()

      expect(screen.getByText('repository_out')).toBeInTheDocument()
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

  describe('ホーム・リマッチ操作', () => {
    beforeEach(() => {
      useBattleStore.setState({ selectedMode: 'npc', selectedDeckId: 42, selectedNpcModel: 'model-a' })
    })

    it('ホームへ戻ると、ゲーム状態と対戦選択状態の両方がリセットされホーム画面へ遷移する', () => {
      useGameStore.getState().updateGameState(makeGameState(1))
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 1, win_reason: 'budget_zero' })

      renderResultPage()

      fireEvent.click(screen.getByText('home'))

      expect(useGameStore.getState().gameOver).toBeNull()
      expect(useBattleStore.getState().selectedMode).toBeNull()
      expect(useBattleStore.getState().selectedDeckId).toBeNull()
      expect(screen.getByTestId('home-screen')).toBeInTheDocument()
    })

    it('リマッチすると、ゲーム状態はリセットされるが対戦選択状態は保持されたままバトル選択画面へ遷移する', () => {
      useGameStore.getState().updateGameState(makeGameState(1))
      useGameStore.getState().setGameOver({ game_id: 'game-abc', winning_player_num: 1, win_reason: 'budget_zero' })

      renderResultPage()

      fireEvent.click(screen.getByText('rematch'))

      expect(useGameStore.getState().gameOver).toBeNull()
      expect(useBattleStore.getState().selectedMode).toBe('npc')
      expect(useBattleStore.getState().selectedDeckId).toBe(42)
      expect(screen.getByTestId('battle-select-screen')).toBeInTheDocument()
    })
  })
})
