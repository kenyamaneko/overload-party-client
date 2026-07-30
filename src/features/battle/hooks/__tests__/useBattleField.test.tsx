import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { act } from 'react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { useBattleField } from '../useBattleField'
import { useGameStore } from '@/stores/gameStore'
import type { GameOverMessage } from '@/types/ws'

function TestHost() {
  useBattleField()
  return null
}

function renderOnBattleRoute() {
  return render(
    <MemoryRouter initialEntries={['/battle']}>
      <Routes>
        <Route path="/battle" element={<TestHost />} />
        <Route path="/battle/result" element={<div data-testid="result-screen" />} />
      </Routes>
    </MemoryRouter>,
  )
}

const GAME_OVER: GameOverMessage = {
  game_id: 'TST-0001',
  winning_player_num: 1,
  win_reason: 'budget_zero',
}

describe('対戦終了後のリザルト画面遷移', () => {
  beforeEach(() => {
    useGameStore.setState({ gameOver: null })
  })

  it('gameOver が未設定のとき、リザルト画面へ遷移しない', () => {
    renderOnBattleRoute()
    expect(screen.queryByTestId('result-screen')).not.toBeInTheDocument()
  })

  it('gameOver が設定されると、リザルト画面へ遷移する', () => {
    renderOnBattleRoute()

    act(() => {
      useGameStore.getState().setGameOver(GAME_OVER)
    })

    expect(screen.getByTestId('result-screen')).toBeInTheDocument()
  })
})
