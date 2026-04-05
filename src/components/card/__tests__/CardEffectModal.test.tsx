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

describe('CardEffectModal', () => {
  it('renders nothing when card is null', () => {
    const { container } = render(<CardEffectModal card={null} onClose={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders modal when card is provided', () => {
    render(<CardEffectModal card={makeCard()} onClose={vi.fn()} />)
    expect(screen.getByText('Test Card')).toBeInTheDocument()
    expect(screen.getByText('SH-0101')).toBeInTheDocument()
  })

  it('renders effect title and body', () => {
    render(<CardEffectModal card={makeCard()} onClose={vi.fn()} />)
    expect(screen.getByText('Firewall')).toBeInTheDocument()
    expect(screen.getByText('Blocks 100 damage')).toBeInTheDocument()
  })

  it('renders no-effect text when effect body is dash', () => {
    const card = makeCard({ effects: [{ title: null, body: '\u2014' }] })
    render(<CardEffectModal card={card} onClose={vi.fn()} />)
    expect(screen.getByText('\u2014 no effect \u2014')).toBeInTheDocument()
  })

  it('calls onClose when overlay is clicked', () => {
    const onClose = vi.fn()
    const { container } = render(<CardEffectModal card={makeCard()} onClose={onClose} />)
    // Click the overlay (outermost div)
    fireEvent.click(container.firstChild as Element)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not call onClose when modal content is clicked', () => {
    const onClose = vi.fn()
    render(<CardEffectModal card={makeCard()} onClose={onClose} />)
    fireEvent.click(screen.getByText('Test Card'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn()
    render(<CardEffectModal card={makeCard()} onClose={onClose} />)
    fireEvent.click(screen.getByText(/CLOSE/))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('calls onClose on Escape key', () => {
    const onClose = vi.fn()
    render(<CardEffectModal card={makeCard()} onClose={onClose} />)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('renders illustrator when provided', () => {
    const card = makeCard({ illustrator: 'ArtistName' })
    render(<CardEffectModal card={card} onClose={vi.fn()} />)
    expect(screen.getByText('Illust. ArtistName')).toBeInTheDocument()
  })

  it('renders flavor text when provided', () => {
    const card = makeCard({ flavor: 'A mighty firewall.' })
    render(<CardEffectModal card={card} onClose={vi.fn()} />)
    expect(screen.getByText('A mighty firewall.')).toBeInTheDocument()
  })
})
