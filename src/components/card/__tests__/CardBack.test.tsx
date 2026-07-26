import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CardBack } from '../CardBack'

describe('カード裏面の描画', () => {
  it('サイズを省略すると、既定 (sm) のサイズで描画される', () => {
    const { container } = render(<CardBack />)
    const el = container.firstElementChild as HTMLElement
    expect(el).toBeTruthy()
    expect(el.style.width).toBe('var(--card-w)')
    expect(el.style.height).toBe('var(--card-h)')
  })

  it('サイズ md のとき、幅 220px・アスペクト比 1:1.4 で描画される', () => {
    const { container } = render(<CardBack size="md" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.style.width).toBe('220px')
    expect(el.style.aspectRatio).toBe('1 / 1.4')
  })

  it('サイズ sm のとき、ロゴ ">_ OP" が表示される', () => {
    render(<CardBack size="sm" />)
    expect(screen.getByText('>_ OP')).toBeInTheDocument()
  })

  it('サイズ md のとき、ロゴ "OVERLOAD PARTY" と ">_" が表示される', () => {
    render(<CardBack size="md" />)
    expect(screen.getByText('OVERLOAD PARTY')).toBeInTheDocument()
    expect(screen.getByText('>_')).toBeInTheDocument()
  })

  it('四隅のコーナーブラケットが左上・右上・左下・右下の順で 4 つ描画される', () => {
    const { container } = render(<CardBack />)
    const corners = container.querySelectorAll('[data-corner]')
    expect(corners).toHaveLength(4)
    expect(corners[0]?.getAttribute('data-corner')).toBe('tl')
    expect(corners[1]?.getAttribute('data-corner')).toBe('tr')
    expect(corners[2]?.getAttribute('data-corner')).toBe('bl')
    expect(corners[3]?.getAttribute('data-corner')).toBe('br')
  })

  it('スキャンライン要素が描画される', () => {
    const { container } = render(<CardBack />)
    const scanline = Array.from(container.querySelectorAll('div')).find(
      (el) => el.style.animation?.includes('card-scanline'),
    )
    expect(scanline).toBeTruthy()
  })

  it('SVG トレースはサイズ md のときだけ描画され、sm では描画されない', () => {
    const { container: smContainer } = render(<CardBack size="sm" />)
    expect(smContainer.querySelector('svg')).toBeNull()

    const { container: mdContainer } = render(<CardBack size="md" />)
    expect(mdContainer.querySelector('svg')).toBeTruthy()
  })

  it('className を渡すと、その class が付与される', () => {
    const { container } = render(<CardBack className="my-class" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('my-class')
  })

  it('style を渡すと、その指定 (opacity) で上書きされる', () => {
    const { container } = render(<CardBack style={{ opacity: 0.5 }} />)
    const el = container.firstElementChild as HTMLElement
    expect(el.style.opacity).toBe('0.5')
  })
})
