import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ListCard } from '../ListCard'
import type { CardDefinition } from '@/types/card'

// Mock factions
vi.mock('@/lib/factions', () => ({
  getFactionDisplay: (f: string) => ({
    theme: {
      primary: f === 'SHE' ? '#ff9100' : '#9e9e9e',
      secondary: f === 'SHE' ? '#ffb74d' : '#bdbdbd',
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
    // getCardTypeIcon no longer used - illustration is now an <img>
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
    effect_text: 'Boost throughput',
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

describe('ListCard', () => {
  it('renders card name', () => {
    render(<ListCard card={makeCard()} />)
    expect(screen.getByText('TestServer')).toBeInTheDocument()
  })

  it('renders card ID in titlebar', () => {
    render(<ListCard card={makeCard({ card_id: 'SH-0007' })} />)
    expect(screen.getByText('SH-0007')).toBeInTheDocument()
  })

  it('renders card illustration image', () => {
    const { container } = render(<ListCard card={makeCard()} />)
    const img = container.querySelector('img')
    expect(img).toBeInTheDocument()
  })

  it('renders stat values for resource type cards', () => {
    render(<ListCard card={makeCard({ elastic: false })} />)
    // TP label (Compute type)
    expect(screen.getByText('TP')).toBeInTheDocument()
    expect(screen.getByText('700')).toBeInTheDocument()
    // AV
    expect(screen.getByText('AV')).toBeInTheDocument()
    expect(screen.getByText('1400')).toBeInTheDocument()
    // Secondary stats — DT replaces DC
    expect(screen.getByText('MC')).toBeInTheDocument()
    expect(screen.getByText('150')).toBeInTheDocument()
    expect(screen.getByText('DT')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('renders YD label for DB type cards', () => {
    render(<ListCard card={makeCard({ card_type: 'Database' as CardDefinition['card_type'], elastic: false })} />)
    expect(screen.getByText('YD')).toBeInTheDocument()
    expect(screen.queryByText('TP')).toBeNull()
  })

  it('renders scalable TP with arrow for scalable cards', () => {
    render(<ListCard card={makeCard({ elastic: true })} />)
    // Scalable indicator arrow
    expect(screen.getByText('→')).toBeInTheDocument()
  })

  it('shows "// no stats" for non-resource type cards', () => {
    render(
      <ListCard card={makeCard({ card_type: 'Strategy' as CardDefinition['card_type'] })} />,
    )
    expect(screen.getByText('// no stats')).toBeInTheDocument()
  })

  it('applies custom className', () => {
    const { container } = render(
      <ListCard card={makeCard()} className="custom-class" />,
    )
    const card = container.firstElementChild as HTMLElement
    expect(card.className).toContain('custom-class')
  })

  it('has correct aspect ratio', () => {
    const { container } = render(<ListCard card={makeCard()} />)
    const card = container.firstElementChild as HTMLElement
    expect(card.className).toContain('aspect-[1/1.4]')
  })
})

describe('faction variety', () => {
  it.each([
    ['SHE', 'Compute'],
    ['Tenki', 'Database'],
    ['Sugar', 'Container'],
    ['Tuners', 'Serverless'],
  ] as const)('renders card for %s faction with %s type', (faction, cardType) => {
    render(
      <ListCard card={makeCard({ faction, card_type: cardType as CardDefinition['card_type'] })} />,
    )
    expect(screen.getByText('TestServer')).toBeInTheDocument()
  })
})
