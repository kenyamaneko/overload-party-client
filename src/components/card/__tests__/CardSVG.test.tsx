import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { CardSVG } from '../CardSVG'
import type { CardSVGProps } from '../CardSVG'

vi.mock('@/lib/assets/cardImage', () => ({
  getCardImageUrl: (cardId: string, artNo: number) => `/cards/${cardId}_${artNo}.webp`,
}))

function makeCardData(overrides?: Partial<CardSVGProps['card']>): CardSVGProps['card'] {
  return {
    id: 'SH-0101',
    name: 'Test Card',
    label: 'Compute',
    faction: 'SHE',
    resizable: true,
    elastic: false,
    statsType: 'full',
    isDB: false,
    tp: 700,
    av: 1400,
    maintenance: 150,
    sla: 400,
    deploy: 1,
    effects: [{ title: 'Firewall', body: 'Blocks 100 damage' }],
    ...overrides,
  }
}

describe('カードSVGの描画 (CardSVG)', () => {
  it('SVG 要素が描画される', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
  })

  it('card_name "MyCard" がヘッダーに描画される', () => {
    const { container } = render(<CardSVG card={makeCardData({ name: 'MyCard' })} />)
    const texts = container.querySelectorAll('text')
    const nameText = Array.from(texts).find((t) => t.textContent === 'MyCard')
    expect(nameText).toBeTruthy()
  })

  it('長いカード名は省略記号 "…" 付きで切り詰められる', () => {
    const { container } = render(<CardSVG card={makeCardData({ name: 'VeryLongCardNameTruncated' })} />)
    const texts = container.querySelectorAll('text')
    const nameText = Array.from(texts).find((t) => t.textContent?.includes('…'))
    expect(nameText).toBeTruthy()
  })

  it.each([
    { given: 'artNo を省略したとき', props: {}, expected: '/cards/SH-0101_0.webp' },
    { given: 'artNo=2 を指定したとき', props: { artNo: 2 }, expected: '/cards/SH-0101_2.webp' },
  ])('$given、illustration image の href が $expected になる', ({ props, expected }) => {
    const { container } = render(<CardSVG card={makeCardData()} {...props} />)
    const image = container.querySelector('image')
    expect(image).toBeInTheDocument()
    expect(image?.getAttribute('href')).toBe(expected)
  })

  it('カード ID "SH-0101" がフッターに描画される', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const texts = container.querySelectorAll('text')
    const footerText = Array.from(texts).find((t) => t.textContent?.includes('SH-0101'))
    expect(footerText).toBeTruthy()
  })

  it('効果があるとき、効果タイトル "Firewall" が描画される', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const texts = container.querySelectorAll('text')
    const effectTitle = Array.from(texts).find((t) => t.textContent === 'Firewall')
    expect(effectTitle).toBeTruthy()
  })

  it('効果がないとき、"no effect" テキストが描画される', () => {
    const card = makeCardData({ effects: [{ title: null, body: '—' }] })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const noEffect = Array.from(texts).find((t) => t.textContent?.includes('no effect'))
    expect(noEffect).toBeTruthy()
  })

  it('statsType が "full" のとき、TP と AV の stat ラベルが描画される', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const texts = container.querySelectorAll('text')
    const tp = Array.from(texts).find((t) => t.textContent === 'TP')
    const av = Array.from(texts).find((t) => t.textContent === 'AV')
    expect(tp).toBeTruthy()
    expect(av).toBeTruthy()
  })

  it('isDB が true のとき、"Yield" ラベルが描画される', () => {
    const card = makeCardData({ isDB: true })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const yieldLabel = Array.from(texts).find((t) => t.textContent === 'Yield')
    expect(yieldLabel).toBeTruthy()
  })

  it('statsType が "none" のとき、TP の stat が描画されない', () => {
    const card = makeCardData({ statsType: 'none', tp: undefined, av: undefined })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const tp = Array.from(texts).find((t) => t.textContent === 'TP')
    expect(tp).toBeFalsy()
  })

  it.each([
    { given: 'resizable が true のとき', overrides: { resizable: true }, badge: 'R' },
    { given: 'elastic が true のとき', overrides: { elastic: true }, badge: 'E' },
  ])('$given、$badge バッジが描画される', ({ overrides, badge }) => {
    const { container } = render(<CardSVG card={makeCardData(overrides)} />)
    const texts = container.querySelectorAll('text')
    const found = Array.from(texts).find((t) => t.textContent === badge)
    expect(found).toBeTruthy()
  })

  it('width=280 を渡すと、svg の width 属性が "280" になる', () => {
    const { container } = render(<CardSVG card={makeCardData()} width={280} />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('width')).toBe('280')
  })

  it.each([
    { given: 'onClick を渡したとき', props: { onClick: vi.fn() }, expected: 'pointer' },
    { given: 'onClick を渡さないとき', props: {}, expected: 'default' },
  ])('$given、svg の cursor が $expected になる', ({ props, expected }) => {
    const { container } = render(<CardSVG card={makeCardData()} {...props} />)
    const svg = container.querySelector('svg')
    expect(svg?.style.cursor).toBe(expected)
  })

  it('SVG をクリックすると、onClick が 1 回呼ばれる', () => {
    const onClick = vi.fn()
    const { container } = render(<CardSVG card={makeCardData()} onClick={onClick} />)
    container.querySelector('svg')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('faction が異なると、異なるテーマ (SVG 内容) が描画される', () => {
    const { container: sheCont } = render(<CardSVG card={makeCardData({ faction: 'SHE' })} />)
    const { container: tenkiCont } = render(<CardSVG card={makeCardData({ faction: 'Tenki' })} />)
    // 異なるファクションは異なるカラーを生成するため、シリアライズした SVG 内容が一致しないことを確認する
    expect(sheCont.innerHTML).not.toBe(tenkiCont.innerHTML)
  })
})
