import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { FieldSlot } from '../FieldSlot'
import type { ResourceInstance } from '@/types/game'

// Mock cardStore
vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: unknown[] }) => unknown) =>
    selector({ allCards: [] }),
}))

// Mock factions
vi.mock('@/lib/factions', () => ({
  getFactionDisplay: () => ({
    gradient: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
    border: 'rgba(100,116,139,0.4)',
    theme: {
      primary: '#9e9e9e', secondary: '#bdbdbd',
      bg: '#141414', border: '#2e2e2e',
      glow: 'rgba(158,158,158,0.08)', surface: '#111111',
      tint: 'rgba(158,158,158,0.04)',
    },
  }),
}))

// Mock constants
vi.mock('@kenyamaneko/overload-party-gamedata/constants', () => ({
  isResourceType: () => true,
}))

// Mock cardTypes (importOriginal to include isDataType)
vi.mock('@/lib/cardTypes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/cardTypes')>()
  return {
    ...actual,
    getCardTypeIcon: () => '🖥️',
    isDataType: () => false,
  }
})

function makeResource(instanceId: string): ResourceInstance {
  return {
    instanceId,
    cardId: 'TEST-0100',
    artNo: 0,
    rank: 'small',
    instanceFamily: '',
    currentAV: 500,
    maxAV: 500,
    currentTP: 200,
    maxTP: 200,
    currentYield: 0,
    maxYield: 0,
    damage: 0,
    attachments: [],
    temporaryEffects: [],
    monetizedAmount: 0,
    hasAttacked: false,
    effectUsedThisTurn: false,
    deployedOnTurn: 1,
    deployOrder: 1,
    faceDown: false,
    elasticBonus: 0,
  }
}

describe('FieldSlot isSelected prop', () => {
  it('shows blue selected glow when isSelected=true', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} isSelected />,
    )
    const glow = container.querySelector('div[class*="select-glow"]')
    expect(glow).toBeInTheDocument()
  })

  it('does not show selected glow when isSelected=false', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} />,
    )
    const glow = container.querySelector('div[class*="select-glow"]')
    expect(glow).toBeNull()
  })

  it('shows selected glow instead of attack-ready glow when both are true', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} canAttack isSelected />,
    )
    const selectGlow = container.querySelector('div[class*="select-glow"]')
    const attackGlow = container.querySelector('div[class*="attack-ready"]')
    expect(selectGlow).toBeInTheDocument()
    expect(attackGlow).toBeNull()
  })

  it('shows attack-ready glow when canAttack=true and isSelected=false', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} canAttack />,
    )
    const attackGlow = container.querySelector('div[class*="attack-ready"]')
    expect(attackGlow).toBeInTheDocument()
    const selectGlow = container.querySelector('div[class*="select-glow"]')
    expect(selectGlow).toBeNull()
  })

  it('calls onSlotClick when selected card is clicked', () => {
    const res = makeResource('res-1')
    const onClick = vi.fn()
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} isSelected onSlotClick={onClick} />,
    )
    // Main card is inside the wrapper div
    const card = container.querySelector('.overflow-hidden.flex.flex-col.cursor-pointer') as HTMLElement
    card.click()
    expect(onClick).toHaveBeenCalledWith('frontend', 0)
  })
})
