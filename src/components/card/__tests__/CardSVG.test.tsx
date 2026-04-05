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

describe('CardSVG', () => {
  it('renders an SVG element', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
  })

  it('renders card name in header', () => {
    const { container } = render(<CardSVG card={makeCardData({ name: 'MyCard' })} />)
    const texts = container.querySelectorAll('text')
    const nameText = Array.from(texts).find((t) => t.textContent === 'MyCard')
    expect(nameText).toBeTruthy()
  })

  it('truncates long card names', () => {
    const { container } = render(<CardSVG card={makeCardData({ name: 'VeryLongCardNameTruncated' })} />)
    const texts = container.querySelectorAll('text')
    const nameText = Array.from(texts).find((t) => t.textContent?.includes('\u2026'))
    expect(nameText).toBeTruthy()
  })

  it('renders illustration image with correct href', () => {
    const { container } = render(<CardSVG card={makeCardData()} artNo={2} />)
    const image = container.querySelector('image')
    expect(image).toBeInTheDocument()
    expect(image?.getAttribute('href')).toBe('/cards/SH-0101_2.webp')
  })

  it('uses artNo=0 by default', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const image = container.querySelector('image')
    expect(image?.getAttribute('href')).toBe('/cards/SH-0101_0.webp')
  })

  it('renders card ID in footer', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const texts = container.querySelectorAll('text')
    const footerText = Array.from(texts).find((t) => t.textContent?.includes('SH-0101'))
    expect(footerText).toBeTruthy()
  })

  it('renders effect title when present', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const texts = container.querySelectorAll('text')
    const effectTitle = Array.from(texts).find((t) => t.textContent === 'Firewall')
    expect(effectTitle).toBeTruthy()
  })

  it('renders no-effect text when no effect', () => {
    const card = makeCardData({ effects: [{ title: null, body: '\u2014' }] })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const noEffect = Array.from(texts).find((t) => t.textContent?.includes('no effect'))
    expect(noEffect).toBeTruthy()
  })

  it('renders TP and AV stats for full statsType', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const texts = container.querySelectorAll('text')
    const tp = Array.from(texts).find((t) => t.textContent === 'TP')
    const av = Array.from(texts).find((t) => t.textContent === 'AV')
    expect(tp).toBeTruthy()
    expect(av).toBeTruthy()
  })

  it('renders Yield label for DB cards', () => {
    const card = makeCardData({ isDB: true })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const yieldLabel = Array.from(texts).find((t) => t.textContent === 'Yield')
    expect(yieldLabel).toBeTruthy()
  })

  it('does not render stats for none statsType', () => {
    const card = makeCardData({ statsType: 'none', tp: undefined, av: undefined })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const tp = Array.from(texts).find((t) => t.textContent === 'TP')
    expect(tp).toBeFalsy()
  })

  it('renders R badge when resizable', () => {
    const { container } = render(<CardSVG card={makeCardData({ resizable: true })} />)
    const texts = container.querySelectorAll('text')
    const rBadge = Array.from(texts).find((t) => t.textContent === 'R')
    expect(rBadge).toBeTruthy()
  })

  it('renders E badge when elastic', () => {
    const { container } = render(<CardSVG card={makeCardData({ elastic: true })} />)
    const texts = container.querySelectorAll('text')
    const eBadge = Array.from(texts).find((t) => t.textContent === 'E')
    expect(eBadge).toBeTruthy()
  })

  it('applies custom width', () => {
    const { container } = render(<CardSVG card={makeCardData()} width={280} />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('width')).toBe('280')
  })

  it('sets pointer cursor when onClick is provided', () => {
    const onClick = vi.fn()
    const { container } = render(<CardSVG card={makeCardData()} onClick={onClick} />)
    const svg = container.querySelector('svg')
    expect(svg?.style.cursor).toBe('pointer')
  })

  it('sets default cursor when no onClick', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const svg = container.querySelector('svg')
    expect(svg?.style.cursor).toBe('default')
  })

  it('calls onClick when SVG is clicked', () => {
    const onClick = vi.fn()
    const { container } = render(<CardSVG card={makeCardData()} onClick={onClick} />)
    container.querySelector('svg')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('renders different themes per faction', () => {
    const { container: sheCont } = render(<CardSVG card={makeCardData({ faction: 'SHE' })} />)
    const { container: tenkiCont } = render(<CardSVG card={makeCardData({ faction: 'Tenki' })} />)
    // Compare the serialized SVG content — different factions produce different colors
    expect(sheCont.innerHTML).not.toBe(tenkiCont.innerHTML)
  })
})
