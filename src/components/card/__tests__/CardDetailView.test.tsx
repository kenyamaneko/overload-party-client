import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CardDetailView } from '../CardDetailView'
import type { CardDefinition } from '@/types/card'

// Mock factions
vi.mock('@/lib/factions', () => ({
  getFactionDisplay: () => ({
    theme: {
      primary: '#ff9100',
      secondary: '#ffb74d',
      bg: '#1a1208',
      border: '#3d2e0a',
      glow: 'rgba(255,145,0,0.15)',
      surface: '#151005',
      tint: 'rgba(255,145,0,0.06)',
    },
  }),
}))

// Mock constants
vi.mock('@/generated/constants', () => ({
  isResourceType: (t: string) =>
    ['Compute', 'Container', 'Database'].includes(t),
}))

// Mock cardTypes (pass through isDataType from real impl)
vi.mock('@/lib/cardTypes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/cardTypes')>()
  return {
    ...actual,
    getCardTypeIcon: () => '🖥️',
    getCardTypeBadgeColor: () => '#42a5f5',
  }
})

function makeCard(overrides?: Partial<CardDefinition>): CardDefinition {
  return {
    card_no: 42,
    card_name: 'TestServer',
    resource_label: '',
    faction: 'SD',
    card_type: 'Compute',
    resizable: false, elastic: true,
    stats: {
      throughput: 700,
      availability: 1400,
      maintenance_cost: 150,
      deploy_turn: 2,
      sla_penalty: 400,
    },
    effect_text: 'Boost throughput by 200',
    effect_id: 'eff_001',
    restriction: 'unlimited',
    is_active: true,
    ...overrides,
  }
}

describe('CardDetailView', () => {
  it('renders card name in SYSTEM INFO section', () => {
    render(<CardDetailView card={makeCard()} />)
    expect(screen.getByText('TestServer')).toBeInTheDocument()
  })

  it('renders card number in titlebar filename', () => {
    render(<CardDetailView card={makeCard()} />)
    expect(screen.getByText('card_042.yaml')).toBeInTheDocument()
  })

  it('renders faction and type info', () => {
    render(<CardDetailView card={makeCard()} />)
    // Appears in SYSTEM INFO and in detail panel origin — use getAllByText
    const matches = screen.getAllByText('SD Compute')
    expect(matches.length).toBeGreaterThanOrEqual(1)
  })

  it('renders section labels', () => {
    render(<CardDetailView card={makeCard()} />)
    expect(screen.getByText('SYSTEM INFO')).toBeInTheDocument()
    expect(screen.getByText('EFFECT')).toBeInTheDocument()
    expect(screen.getByText('STATS')).toBeInTheDocument()
  })

  it('renders effect text with $ prompt and ▼ indicator', () => {
    render(<CardDetailView card={makeCard()} />)
    // Effect text appears in both main view and detail panel
    const effectTexts = screen.getAllByText('Boost throughput by 200')
    expect(effectTexts.length).toBeGreaterThanOrEqual(1)
    // $ prompt appears in both main view and detail panel
    const dollarSigns = screen.getAllByText('$')
    expect(dollarSigns.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('▼')).toBeInTheDocument()
  })

  it('shows "// no effect" when no effect text', () => {
    render(<CardDetailView card={makeCard({ effect_text: '' })} />)
    expect(screen.getByText('// no effect')).toBeInTheDocument()
  })

  it('renders stat values for resource cards', () => {
    render(<CardDetailView card={makeCard()} />)
    expect(screen.getByText('TP')).toBeInTheDocument()
    expect(screen.getByText('AV')).toBeInTheDocument()
    expect(screen.getByText('MC')).toBeInTheDocument()
  })

  it('shows "// no stats" for non-resource cards', () => {
    render(
      <CardDetailView
        card={makeCard({ card_type: 'Strategy' as CardDefinition['card_type'] })}
      />,
    )
    expect(screen.getByText('// no stats')).toBeInTheDocument()
  })

  it('shows owned count when provided', () => {
    render(<CardDetailView card={makeCard()} ownedCount={3} />)
    // Open the detail panel first
    fireEvent.click(screen.getByText('TestServer'))
    expect(screen.getByText('所持: 3')).toBeInTheDocument()
  })

  it('opens detail panel on click', () => {
    render(<CardDetailView card={makeCard()} />)
    const panel = screen.getByText('TestServer').closest('[class*="cursor-pointer"]')!
    fireEvent.click(panel)
    // After click, the detail panel should be visible (maxHeight > 0)
    expect(screen.getByText('✕ CLOSE')).toBeInTheDocument()
  })

  it('closes detail panel with close button', () => {
    render(<CardDetailView card={makeCard()} />)
    // Open
    const card = screen.getByText('TestServer').closest('[class*="cursor-pointer"]')!
    fireEvent.click(card)
    // Close
    fireEvent.click(screen.getByText('✕ CLOSE'))
    // The close button should still exist but panel should be hidden (opacity 0)
    const panel = screen.getByText('✕ CLOSE').closest('[class*="transition-all"]') as HTMLElement
    expect(panel.style.opacity).toBe('0')
  })

  it('renders card type icon', () => {
    render(<CardDetailView card={makeCard()} />)
    expect(screen.getByText('🖥️')).toBeInTheDocument()
  })

  it('renders card type badge', () => {
    render(<CardDetailView card={makeCard()} />)
    expect(screen.getByText('Compute')).toBeInTheDocument()
  })
})

describe('scalability badges', () => {
  it('renders "E" badge for elastic cards', () => {
    render(<CardDetailView card={makeCard({ elastic: true, resizable: false })} />)
    expect(screen.getByText('E')).toBeInTheDocument()
  })

  it('renders "R" badge for resizable cards', () => {
    render(<CardDetailView card={makeCard({ resizable: true, elastic: false })} />)
    expect(screen.getByText('R')).toBeInTheDocument()
  })

  it('renders both "R" and "E" badges for RE cards', () => {
    render(<CardDetailView card={makeCard({ resizable: true, elastic: true })} />)
    expect(screen.getByText('R')).toBeInTheDocument()
    expect(screen.getByText('E')).toBeInTheDocument()
  })

  it('renders no scalability badges when both false', () => {
    render(<CardDetailView card={makeCard({ resizable: false, elastic: false })} />)
    expect(screen.queryByText('R')).toBeNull()
    expect(screen.queryByText('E')).toBeNull()
  })
})

describe('DB card type display', () => {
  it('shows stats section for Database card type', () => {
    render(
      <CardDetailView
        card={makeCard({ card_type: 'Database' as CardDefinition['card_type'] })}
      />,
    )
    // Database is a resource type, so stats should show
    expect(screen.getByText('STATS')).toBeInTheDocument()
    expect(screen.queryByText('// no stats')).toBeNull()
  })
})
