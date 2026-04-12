import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CardBack } from '../CardBack'

describe('CardBack', () => {
  it('renders at sm size by default', () => {
    const { container } = render(<CardBack />)
    const el = container.firstElementChild as HTMLElement
    expect(el).toBeTruthy()
    expect(el.style.width).toBe('var(--card-w)')
    expect(el.style.height).toBe('var(--card-h)')
  })

  it('renders at md size', () => {
    const { container } = render(<CardBack size="md" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.style.width).toBe('220px')
    expect(el.style.aspectRatio).toBe('1 / 1.4')
  })

  it('renders logo text for sm', () => {
    render(<CardBack size="sm" />)
    expect(screen.getByText('>_ OP')).toBeInTheDocument()
  })

  it('renders logo text for md', () => {
    render(<CardBack size="md" />)
    expect(screen.getByText('OVERLOAD PARTY')).toBeInTheDocument()
    expect(screen.getByText('>_')).toBeInTheDocument()
  })

  it('renders four corner brackets', () => {
    const { container } = render(<CardBack />)
    const corners = container.querySelectorAll('[data-corner]')
    expect(corners).toHaveLength(4)
    expect(corners[0]?.getAttribute('data-corner')).toBe('tl')
    expect(corners[1]?.getAttribute('data-corner')).toBe('tr')
    expect(corners[2]?.getAttribute('data-corner')).toBe('bl')
    expect(corners[3]?.getAttribute('data-corner')).toBe('br')
  })

  it('renders scanline element', () => {
    const { container } = render(<CardBack />)
    // スキャンライン div が card-scanline アニメーションを持つことを確認
    const scanline = Array.from(container.querySelectorAll('div')).find(
      (el) => el.style.animation?.includes('card-scanline'),
    )
    expect(scanline).toBeTruthy()
  })

  it('renders SVG traces only at md size', () => {
    const { container: smContainer } = render(<CardBack size="sm" />)
    expect(smContainer.querySelector('svg')).toBeNull()

    const { container: mdContainer } = render(<CardBack size="md" />)
    expect(mdContainer.querySelector('svg')).toBeTruthy()
  })

  it('applies custom className', () => {
    const { container } = render(<CardBack className="my-class" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('my-class')
  })

  it('applies custom style overrides', () => {
    const { container } = render(<CardBack style={{ opacity: 0.5 }} />)
    const el = container.firstElementChild as HTMLElement
    expect(el.style.opacity).toBe('0.5')
  })
})
