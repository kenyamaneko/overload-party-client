import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ListCard } from '../ListCard'
import type { CardDefinition } from '@/types/card'

// Mock factions
vi.mock('@/lib/factions', () => ({
  getFactionDisplay: (f: string) => ({
    theme: {
      primary: f === 'SD' ? '#ff9100' : '#9e9e9e',
      secondary: f === 'SD' ? '#ffb74d' : '#bdbdbd',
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

// Mock cardTypes
vi.mock('@/lib/cardTypes', () => ({
  getCardTypeIcon: () => '🖥️',
}))

function makeCard(overrides?: Partial<CardDefinition>): CardDefinition {
  return {
    card_no: 42,
    card_name: 'TestServer',
    faction: 'SD',
    card_type: 'Compute',
    resizable: false, elastic: true,
    stats: {
      throughput: 700,
      availability: 1400,
      maintenance_cost: 150,
      deploy_cost: 400,
      sla_penalty: 400,
    },
    effect_text: 'Boost throughput',
    effect_id: 'eff_001',
    restriction: 'unlimited',
    is_active: true,
    ...overrides,
  }
}

describe('ListCard', () => {
  it('renders card name', () => {
    render(<ListCard card={makeCard()} />)
    expect(screen.getByText('TestServer')).toBeInTheDocument()
  })

  it('renders card number in titlebar', () => {
    render(<ListCard card={makeCard({ card_no: 7 })} />)
    expect(screen.getByText('#7')).toBeInTheDocument()
  })

  it('renders card type icon', () => {
    render(<ListCard card={makeCard()} />)
    expect(screen.getByText('🖥️')).toBeInTheDocument()
  })

  it('renders stat values for resource type cards', () => {
    render(<ListCard card={makeCard({ elastic: false })} />)
    // TP label
    expect(screen.getByText('TP')).toBeInTheDocument()
    // TP value (non-scalable renders once)
    expect(screen.getByText('700')).toBeInTheDocument()
    // AV
    expect(screen.getByText('AV')).toBeInTheDocument()
    expect(screen.getByText('1400')).toBeInTheDocument()
    // Secondary stats
    expect(screen.getByText('MC')).toBeInTheDocument()
    expect(screen.getByText('150')).toBeInTheDocument()
    expect(screen.getByText('DC')).toBeInTheDocument()
    // DC and SLA share same value 400 — use getAllByText
    const vals400 = screen.getAllByText('400')
    expect(vals400.length).toBe(2) // DC=400 and SLA=400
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
    ['SD', 'Compute'],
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
