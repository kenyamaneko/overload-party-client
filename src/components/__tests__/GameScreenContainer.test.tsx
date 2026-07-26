import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

// 決定論的なサイズを返すよう useGameSize をモック
const mockSize = { width: 360, height: 780 }
vi.mock('@/hooks/useGameSize', () => ({
  useGameSize: () => ({
    width: mockSize.width,
    height: mockSize.height,
    ref: () => {},
  }),
}))

import { GameScreenContainer } from '../GameScreenContainer'

describe('ゲーム画面コンテナのレイアウト', () => {
  beforeEach(() => {
    mockSize.width = 360
    mockSize.height = 780
  })

  it('子要素をゲームエリア内に描画する', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child">hello</div>
      </GameScreenContainer>,
    )
    expect(screen.getByTestId('child')).toBeInTheDocument()
  })

  it.each<['overflow' | 'position', string]>([
    ['overflow', 'hidden'],
    ['position', 'relative'],
  ])('ゲームエリアに %s: %s が設定される', (prop, value) => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    const gameArea = screen.getByTestId('child').parentElement!
    expect(gameArea.style[prop]).toBe(value)
  })

  it('ゲームエリアが計算されたサイズ 360×780 で描画される', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    const gameArea = screen.getByTestId('child').parentElement!
    expect(gameArea.style.width).toBe('360px')
    expect(gameArea.style.height).toBe('780px')
  })

  it('外側ラッパーもはみ出しを隠す', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    // 外側ラッパーは子要素の祖父母
    const gameArea = screen.getByTestId('child').parentElement!
    const outerWrapper = gameArea.parentElement!
    expect(outerWrapper.style.overflow).toBe('hidden')
  })

  it.each<[string, string]>([
    ['--gw', '360px'],
    // --card-w = width * 0.162 = 360 * 0.162 = 58.32
    ['--card-w', '58.32px'],
  ])('ゲームエリアの CSS 変数 %s が %s になる', (varName, value) => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    const gameArea = screen.getByTestId('child').parentElement!
    expect(gameArea.style.getPropertyValue(varName)).toBe(value)
  })

  it('カードの高さがカード幅の 1.4 倍 (縦横比 1:1.4) になる', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    const gameArea = screen.getByTestId('child').parentElement!
    // --card-h = width * 0.162 * 1.4 = 360 * 0.162 * 1.4 = 81.648
    const cardH = parseFloat(gameArea.style.getPropertyValue('--card-h'))
    expect(cardH).toBeCloseTo(360 * 0.162 * 1.4, 1)
  })
})
