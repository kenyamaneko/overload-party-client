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

describe('カードSVGの描画', () => {
  it('SVG が描画される', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
  })

  it('カード名 "MyCard" がヘッダーに描画される', () => {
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

  it('カード名が 10 文字なら、省略記号なしでそのまま表示される', () => {
    const { container } = render(<CardSVG card={makeCardData({ name: 'AAAAAAAAAA' })} />)
    const texts = container.querySelectorAll('text')
    const nameText = Array.from(texts).find((t) => t.textContent === 'AAAAAAAAAA')
    expect(nameText).toBeTruthy()
  })

  it('カード名が 11 文字なら、先頭 9 文字と省略記号になる', () => {
    const { container } = render(<CardSVG card={makeCardData({ name: 'AAAAAAAAAAA' })} />)
    const texts = container.querySelectorAll('text')
    const nameText = Array.from(texts).find((t) => t.textContent === 'AAAAAAAAA…')
    expect(nameText).toBeTruthy()
  })

  it('未知の陣営は、N のロゴで表示される', () => {
    const card = makeCardData({ faction: 'UnknownFaction' as unknown as CardSVGProps['card']['faction'] })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const logoN = Array.from(texts).find((t) => t.textContent === 'N')
    expect(logoN).toBeTruthy()
  })

  it.each<[string, { artNo?: number }, string]>([
    ['artNo を省略したとき', {}, '/cards/SH-0101_0.webp'],
    ['artNo=2 を指定したとき', { artNo: 2 }, '/cards/SH-0101_2.webp'],
  ])('%s、カード画像の URL が %s になる', (_given, props, expected) => {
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

  it('stat 種別が full のとき、TP と AV のラベルが描画される', () => {
    const { container } = render(<CardSVG card={makeCardData()} />)
    const texts = container.querySelectorAll('text')
    const tp = Array.from(texts).find((t) => t.textContent === 'TP')
    const av = Array.from(texts).find((t) => t.textContent === 'AV')
    expect(tp).toBeTruthy()
    expect(av).toBeTruthy()
  })

  it('DB系のとき、"Yield" ラベルが描画される', () => {
    const card = makeCardData({ isDB: true })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const yieldLabel = Array.from(texts).find((t) => t.textContent === 'Yield')
    expect(yieldLabel).toBeTruthy()
  })

  it('stat 種別が none のとき、TP のラベルが描画されない', () => {
    const card = makeCardData({ statsType: 'none', tp: undefined, av: undefined })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const tp = Array.from(texts).find((t) => t.textContent === 'TP')
    expect(tp).toBeFalsy()
  })

  it('アタッチ型カードは、TP と AV を表示せず維持費・SLA・Deploy を表示する', () => {
    const card = makeCardData({ statsType: 'attach', tp: undefined, av: undefined, maintenance: 150, sla: 400, deploy: 3 })
    const { container } = render(<CardSVG card={card} />)
    const texts = container.querySelectorAll('text')
    const tp = Array.from(texts).find((t) => t.textContent === 'TP')
    const av = Array.from(texts).find((t) => t.textContent === 'AV')
    const maintenanceValue = Array.from(texts).find((t) => t.textContent === '150')
    const slaValue = Array.from(texts).find((t) => t.textContent === '400')
    const deployValue = Array.from(texts).find((t) => t.textContent === '3')
    expect(tp).toBeFalsy()
    expect(av).toBeFalsy()
    expect(maintenanceValue).toBeTruthy()
    expect(slaValue).toBeTruthy()
    expect(deployValue).toBeTruthy()
  })

  it.each<[string, Partial<CardSVGProps['card']>, string]>([
    ['リサイズ可能のとき', { resizable: true }, 'R'],
    ['エラスティックのとき', { elastic: true }, 'E'],
  ])('%s、%s バッジが描画される', (_given, overrides, badge) => {
    const { container } = render(<CardSVG card={makeCardData(overrides)} />)
    const texts = container.querySelectorAll('text')
    const found = Array.from(texts).find((t) => t.textContent === badge)
    expect(found).toBeTruthy()
  })

  it('width=280 を渡すと、SVG の幅が 280 になる', () => {
    const { container } = render(<CardSVG card={makeCardData()} width={280} />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('width')).toBe('280')
  })

  it.each<[string, { onClick?: () => void }, string]>([
    ['クリックハンドラを渡したとき', { onClick: vi.fn() }, 'pointer'],
    ['渡さないとき', {}, 'default'],
  ])('%s、カーソルが %s になる', (_given, props, expected) => {
    const { container } = render(<CardSVG card={makeCardData()} {...props} />)
    const svg = container.querySelector('svg')
    expect(svg?.style.cursor).toBe(expected)
  })

  it('SVG をクリックすると、クリックが親に通知される', () => {
    const onClick = vi.fn()
    const { container } = render(<CardSVG card={makeCardData()} onClick={onClick} />)
    container.querySelector('svg')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('陣営が異なると、異なるテーマで描画される', () => {
    const { container: sheCont } = render(<CardSVG card={makeCardData({ faction: 'SHE' })} />)
    const { container: tenkiCont } = render(<CardSVG card={makeCardData({ faction: 'Tenki' })} />)
    // 異なるファクションは異なるカラーを生成するため、シリアライズした SVG 内容が一致しないことを確認する
    expect(sheCont.innerHTML).not.toBe(tenkiCont.innerHTML)
  })
})
