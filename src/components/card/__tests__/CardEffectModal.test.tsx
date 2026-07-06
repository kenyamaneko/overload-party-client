import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CardEffectModal } from '../CardEffectModal'
import type { CardForModal } from '../CardEffectModal'

function makeCard(overrides?: Partial<CardForModal>): CardForModal {
  return {
    id: 'SH-0101',
    name: 'Test Card',
    faction: 'SHE',
    label: 'Compute',
    effects: [{ title: 'Firewall', body: 'Blocks 100 damage' }],
    ...overrides,
  }
}

describe('カード効果モーダルの表示 (CardEffectModal)', () => {
  it('card が null のとき、何も描画されない', () => {
    const { container } = render(<CardEffectModal card={null} onClose={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it('card を渡すと、カード名 "Test Card" と ID "SH-0101" が表示される', () => {
    render(<CardEffectModal card={makeCard()} onClose={vi.fn()} />)
    expect(screen.getByText('Test Card')).toBeInTheDocument()
    expect(screen.getByText('SH-0101')).toBeInTheDocument()
  })

  it('効果を渡すと、効果タイトル "Firewall" と本文 "Blocks 100 damage" が表示される', () => {
    render(<CardEffectModal card={makeCard()} onClose={vi.fn()} />)
    expect(screen.getByText('Firewall')).toBeInTheDocument()
    expect(screen.getByText('Blocks 100 damage')).toBeInTheDocument()
  })

  it('効果本文がダッシュ "—" のとき、"— no effect —" と表示される', () => {
    const card = makeCard({ effects: [{ title: null, body: '—' }] })
    render(<CardEffectModal card={card} onClose={vi.fn()} />)
    expect(screen.getByText('— no effect —')).toBeInTheDocument()
  })

  it('オーバーレイをクリックすると、onClose が 1 回呼ばれる', () => {
    const onClose = vi.fn()
    const { container } = render(<CardEffectModal card={makeCard()} onClose={onClose} />)
    fireEvent.click(container.firstChild as Element)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('モーダル本体をクリックしても、onClose は呼ばれない', () => {
    const onClose = vi.fn()
    render(<CardEffectModal card={makeCard()} onClose={onClose} />)
    fireEvent.click(screen.getByText('Test Card'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('CLOSE ボタンをクリックすると、onClose が 1 回呼ばれる', () => {
    const onClose = vi.fn()
    render(<CardEffectModal card={makeCard()} onClose={onClose} />)
    fireEvent.click(screen.getByText(/CLOSE/))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('Escape キーを押すと、onClose が 1 回呼ばれる', () => {
    const onClose = vi.fn()
    render(<CardEffectModal card={makeCard()} onClose={onClose} />)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('illustrator を渡すと、"Illust. ArtistName" が表示される', () => {
    const card = makeCard({ illustrator: 'ArtistName' })
    render(<CardEffectModal card={card} onClose={vi.fn()} />)
    expect(screen.getByText('Illust. ArtistName')).toBeInTheDocument()
  })

  it('flavor を渡すと、フレーバーテキスト "A mighty firewall." が表示される', () => {
    const card = makeCard({ flavor: 'A mighty firewall.' })
    render(<CardEffectModal card={card} onClose={vi.fn()} />)
    expect(screen.getByText('A mighty firewall.')).toBeInTheDocument()
  })
})
