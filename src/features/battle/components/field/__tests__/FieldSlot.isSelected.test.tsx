import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { FieldSlot } from '../FieldSlot'
import type { DeployedResource } from '@/types/game'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: unknown[] }) => unknown) =>
    selector({ allCards: [] }),
}))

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

vi.mock('@kenyamaneko/overload-party-game-design-constants', () => ({
  isResourceType: () => true,
}))

vi.mock('@/lib/cardTypes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/cardTypes')>()
  return {
    ...actual,
    getCardTypeIcon: () => '🖥️',
    isDataType: () => false,
  }
})

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

function makeResource(instanceID: string): DeployedResource {
  return {
    instanceID,
    cardID: 'TEST-0100',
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
  }
}

describe('isSelected による選択グローの表示', () => {
  it('isSelected=true のとき、青い選択グロー (select-glow) を表示する', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} isSelected />,
    )
    const glow = container.querySelector('[data-instance-id] div[class*="select-glow"]')
    expect(glow).toBeInTheDocument()
  })

  it('isSelected を指定しないとき、選択グロー (select-glow) を表示しない', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} />,
    )
    const glow = container.querySelector('[data-instance-id] div[class*="select-glow"]')
    expect(glow).toBeNull()
  })

  it('isSelected と canAttack がどちらも true のとき、攻撃可能グロー (attack-ready) ではなく選択グロー (select-glow) を表示する', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} canAttack isSelected />,
    )
    const selectGlow = container.querySelector('[data-instance-id] div[class*="select-glow"]')
    const attackGlow = container.querySelector('[data-instance-id] div[class*="attack-ready"]')
    expect(selectGlow).toBeInTheDocument()
    expect(attackGlow).toBeNull()
  })

  it('canAttack=true で isSelected を指定しないとき、攻撃可能グロー (attack-ready) を表示する', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} canAttack />,
    )
    const attackGlow = container.querySelector('[data-instance-id] div[class*="attack-ready"]')
    const selectGlow = container.querySelector('[data-instance-id] div[class*="select-glow"]')
    expect(attackGlow).toBeInTheDocument()
    expect(selectGlow).toBeNull()
  })

  it('選択中のカードをクリックすると、onSlotClick が zone=frontend・index=0 で呼ばれる', () => {
    const res = makeResource('res-1')
    const onClick = vi.fn()
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} isSelected onSlotClick={onClick} />,
    )
    const card = container.querySelector('[data-instance-id] .cursor-pointer') as HTMLElement
    fireEvent.click(card)
    expect(onClick).toHaveBeenCalledWith('frontend', 0)
  })

  it('isSelected=true のとき、選択グロー (select-glow) に枠線 (border-2) が付く', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} isSelected />,
    )
    const glow = container.querySelector('[data-instance-id] div[class*="select-glow"]') as HTMLElement
    expect(glow).toBeInTheDocument()
    expect(glow.className).toContain('border-2')
  })

  it('canAttack=true のとき、攻撃可能グロー (attack-ready) に枠線 (border-2) が付く', () => {
    const res = makeResource('res-1')
    const { container } = render(
      <FieldSlot resource={res} zone="frontend" index={0} canAttack />,
    )
    const glow = container.querySelector('[data-instance-id] div[class*="attack-ready"]') as HTMLElement
    expect(glow).toBeInTheDocument()
    expect(glow.className).toContain('border-2')
  })
})
