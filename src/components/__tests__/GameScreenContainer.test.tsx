import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

// Mock useGameSize to return deterministic dimensions
const mockSize = { width: 360, height: 780 }
vi.mock('@/hooks/useGameSize', () => ({
  useGameSize: () => ({
    width: mockSize.width,
    height: mockSize.height,
    ref: () => {},
  }),
}))

import { GameScreenContainer } from '../GameScreenContainer'

describe('GameScreenContainer', () => {
  beforeEach(() => {
    mockSize.width = 360
    mockSize.height = 780
  })

  it('renders children inside the game area', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child">hello</div>
      </GameScreenContainer>,
    )
    expect(screen.getByTestId('child')).toBeInTheDocument()
  })

  it('applies overflow:hidden to the game area to clip overflowing content', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child">content</div>
      </GameScreenContainer>,
    )
    // The game area div is the parent of the child
    const child = screen.getByTestId('child')
    const gameArea = child.parentElement!
    expect(gameArea.style.overflow).toBe('hidden')
  })

  it('sets game area dimensions from useGameSize', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    const gameArea = screen.getByTestId('child').parentElement!
    expect(gameArea.style.width).toBe('360px')
    expect(gameArea.style.height).toBe('780px')
  })

  it('sets position:relative on game area so fixed children are scoped', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    const gameArea = screen.getByTestId('child').parentElement!
    expect(gameArea.style.position).toBe('relative')
  })

  it('applies overflow:hidden on outer wrapper to prevent any bleed', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    // Outer wrapper is the grandparent of the child
    const gameArea = screen.getByTestId('child').parentElement!
    const outerWrapper = gameArea.parentElement!
    expect(outerWrapper.style.overflow).toBe('hidden')
  })

  it('sets --gw CSS variable to game width', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    const gameArea = screen.getByTestId('child').parentElement!
    expect(gameArea.style.getPropertyValue('--gw')).toBe('360px')
  })

  it('sets --card-w CSS variable based on game width', () => {
    render(
      <GameScreenContainer>
        <div data-testid="child" />
      </GameScreenContainer>,
    )
    const gameArea = screen.getByTestId('child').parentElement!
    // --card-w = width * 0.162 = 360 * 0.162 = 58.32
    expect(gameArea.style.getPropertyValue('--card-w')).toBe('58.32px')
  })

  it('sets --card-h CSS variable with 1:1.4 aspect ratio', () => {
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
