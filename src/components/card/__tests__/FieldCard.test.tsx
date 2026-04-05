import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FieldCard } from '../FieldCard'
import type { DeployedResource } from '@/types/game'
import type { CardDefinition } from '@/types/card'
import type { FactionTheme } from '@/lib/factions'

// Mock cardTypes (pass through isDataType from real impl)
vi.mock('@/lib/cardTypes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/cardTypes')>()
  return {
    ...actual,
    // getCardTypeIcon no longer used - illustration is now an <img>
  }
})

const theme: FactionTheme = {
  primary: '#ff9100',
  secondary: '#ffb74d',
  bg: '#1a1208',
  border: '#3d2e0a',
  glow: 'rgba(255,145,0,0.15)',
  surface: '#151005',
  tint: 'rgba(255,145,0,0.06)',
}

function makeResource(overrides?: Partial<DeployedResource>): DeployedResource {
  return {
    instanceID: 'res-1',
    cardID: 'TEST-0042',
    artNo: 0,
    rank: 'small',
    instanceFamily: 'M',
    currentAV: 1000,
    maxAV: 1400,
    currentTP: 500,
    maxTP: 700,
    currentYield: 0,
    maxYield: 0,
    damage: 0,
    temporaryEffects: [],
    monetizedAmount: 0,
    hasAttacked: false,
    effectUsedThisTurn: false,
    deployedOnTurn: 1,
    deployOrder: 1,
    faceUp: true,
    elasticBonus: 0,
    deployingTurnsLeft: 0,
    effectUsedThisGame: false,
    lastAttackTurn: 0,
    ...overrides,
  }
}

function makeCardDef(overrides?: Partial<CardDefinition>): CardDefinition {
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
    effect_text: '',
    effects: [],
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

describe('FieldCard', () => {
  it('renders card name from cardDef', () => {
    render(
      <FieldCard cardDef={makeCardDef()} resource={makeResource()} faction="SHE" theme={theme} />,
    )
    expect(screen.getByText('TestServer')).toBeInTheDocument()
  })

  it('falls back to card ID when cardDef is undefined', () => {
    render(
      <FieldCard resource={makeResource({ cardID: 'TEST-0099' })} faction="SHE" theme={theme} />,
    )
    // cardID appears in both titlebar and name fallback
    const matches = screen.getAllByText('#TEST-0099')
    expect(matches.length).toBe(2)
  })

  it('renders card ID in titlebar', () => {
    render(
      <FieldCard cardDef={makeCardDef()} resource={makeResource()} faction="SHE" theme={theme} />,
    )
    expect(screen.getByText('#TEST-0042')).toBeInTheDocument()
  })

  it('renders card illustration image', () => {
    const { container } = render(
      <FieldCard cardDef={makeCardDef()} resource={makeResource()} faction="SHE" theme={theme} />,
    )
    const img = container.querySelector('img')
    expect(img).toBeInTheDocument()
  })

  it('displays currentTP value', () => {
    render(
      <FieldCard
        cardDef={makeCardDef()}
        resource={makeResource({ currentTP: 350 })}
        faction="SHE"
        theme={theme}
      />,
    )
    expect(screen.getByText('350')).toBeInTheDocument()
  })

  it('displays currentAV value', () => {
    render(
      <FieldCard
        cardDef={makeCardDef()}
        resource={makeResource({ currentAV: 800 })}
        faction="SHE"
        theme={theme}
      />,
    )
    expect(screen.getByText('800')).toBeInTheDocument()
  })

  it('renders TP and AV labels', () => {
    render(
      <FieldCard cardDef={makeCardDef()} resource={makeResource()} faction="SHE" theme={theme} />,
    )
    expect(screen.getByText('TP')).toBeInTheDocument()
    expect(screen.getByText('AV')).toBeInTheDocument()
  })

  it('AV gauge bar reflects current/max ratio', () => {
    const { container } = render(
      <FieldCard
        cardDef={makeCardDef()}
        resource={makeResource({ currentAV: 700, maxAV: 1400 })}
        faction="SHE"
        theme={theme}
      />,
    )
    // The AV gauge bar should have width 50%
    const avBar = container.querySelector('.transition-all') as HTMLElement
    expect(avBar).toBeTruthy()
    expect(avBar.style.width).toBe('50%')
  })

  it('renders titlebar with window dots', () => {
    const { container } = render(
      <FieldCard cardDef={makeCardDef()} resource={makeResource()} faction="SHE" theme={theme} />,
    )
    // 3 macOS dots (red, yellow, green)
    const dots = container.querySelectorAll('span[style*="border-radius: 50%"]')
    expect(dots.length).toBe(3)
  })
})
