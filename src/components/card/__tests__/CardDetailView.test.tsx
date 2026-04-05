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
vi.mock('@kenyamaneko/overload-party-gamedata/constants', () => ({
  isResourceType: (t: string) =>
    ['Compute', 'Container', 'Database'].includes(t),
}))

// Mock cardTypes (pass through isDataType from real impl)
vi.mock('@/lib/cardTypes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/cardTypes')>()
  return {
    ...actual,
    getCardTypeBadgeColor: () => '#42a5f5',
  }
})

function makeCard(overrides?: Partial<CardDefinition>): CardDefinition {
  return {
    card_id: 'TEST-0042',
    card_name: 'TestServer',
    resource_label: '',
    faction: 'SHE',
    card_type: 'Compute',
    resizable: false, elastic: true,
    deploy_turns: 2,
    elastic_increment: 0,
    free_tier: false,
    cost_per_request: 0,
    stats: {
      throughput: 700,
      availability: 1400,
      maintenance_cost: 150,
      sla_penalty: 400,
    },
    effect_text: 'Boost throughput by 200',
    effects: ['eff_001'],
    passive_effects: [],
    platform_effects: [],
    attachment_effects: [],
    restriction: 'unlimited',
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  }
}

describe('CardDetailView', () => {
  it('renders card name in SYSTEM INFO section', () => {
    render(<CardDetailView card={makeCard()} />)
    expect(screen.getByText('TestServer')).toBeInTheDocument()
  })

  it('renders card ID in titlebar filename', () => {
    render(<CardDetailView card={makeCard()} />)
    expect(screen.getByText('card_TEST-0042.yaml')).toBeInTheDocument()
  })

  it('renders faction and type info', () => {
    render(<CardDetailView card={makeCard()} />)
    // Appears in SYSTEM INFO and in detail panel origin — use getAllByText
    const matches = screen.getAllByText('SHE Compute')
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
    // Detail view uses full Japanese names
    expect(screen.getByText('スループット')).toBeInTheDocument()
    expect(screen.getByText('可用性')).toBeInTheDocument()
    expect(screen.getByText('維持費')).toBeInTheDocument()
    expect(screen.getByText('SLAペナルティ')).toBeInTheDocument()
    // DT shows abbreviated (small area)
    expect(screen.getByText('デプロイ')).toBeInTheDocument()
    expect(screen.getByText('ターン')).toBeInTheDocument()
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
    // Open detail panel via ownedCount path (need to open it via EFFECT area click)
    const effectText = screen.getAllByText('Boost throughput by 200')[0]!
    fireEvent.click(effectText)
    expect(screen.getByText('所持: 3')).toBeInTheDocument()
  })

  it('opens detail panel on click on EFFECT area', () => {
    render(<CardDetailView card={makeCard()} />)
    // Click the first (visible) EFFECT text row
    const effectText = screen.getAllByText('Boost throughput by 200')[0]!
    fireEvent.click(effectText)
    // After click, the detail panel should be visible
    expect(screen.getByText('✕ CLOSE')).toBeInTheDocument()
  })

  it('closes detail panel with close button', () => {
    render(<CardDetailView card={makeCard()} />)
    // Open via first (visible) EFFECT text row
    const effectText = screen.getAllByText('Boost throughput by 200')[0]!
    fireEvent.click(effectText)
    fireEvent.click(screen.getByText('✕ CLOSE'))
    // The close button should still exist but panel should be hidden (opacity 0)
    const panel = screen.getByText('✕ CLOSE').closest('[class*="transition-all"]') as HTMLElement
    expect(panel.style.opacity).toBe('0')
  })

  it('does NOT open detail panel when clicking outside EFFECT area', () => {
    render(<CardDetailView card={makeCard()} />)
    // Clicking the card name (outside EFFECT area) should NOT open the panel
    fireEvent.click(screen.getByText('TestServer'))
    // ✕ CLOSE is always in the DOM; panel stays hidden (opacity: 0) when not opened
    const panel = screen.queryByText('✕ CLOSE')?.closest('[class*="transition-all"]') as HTMLElement | null
    expect(panel?.style.opacity).toBe('0')
  })

  it('renders card illustration image', () => {
    const { container } = render(<CardDetailView card={makeCard()} />)
    const img = container.querySelector('img')
    expect(img).toBeInTheDocument()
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
