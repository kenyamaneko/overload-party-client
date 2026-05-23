import { describe, it, expect } from 'vitest'
import {
  isDBType,
  resolveStatsType,
  resolveLabel,
  parseEffectText,
  toCardSVGData,
  overrideWithDeployed,
  calcMaxStats,
} from '../cardUtils'
import type { CardDefinition } from '@kenyamaneko/overload-party-api-card'
import type { DeployedResource } from '@/types/game'

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

const mockTs = '2026-01-01T00:00:00Z'
// openapi-typescript は effects を opaque object として公開する。
// テストで内容を assert していないので空オブジェクトで十分。
const baseEffects = {
  effects: {},
  passive_effects: [],
  platform_effects: [],
  attachment_effects: [],
}
// free_tier は openapi で int64 として宣言されているので 0/1 で表現する。
const FREE_TIER_DISABLED = 0

function makeComputeCard(overrides?: Partial<CardDefinition>): CardDefinition {
  return {
    card_id: 'SH-0101',
    card_name: 'Test Compute',
    resource_label: 'Compute',
    faction: 'SHE',
    card_type: 'Compute',
    deploy_turns: 1,
    resizable: true,
    elastic: false,
    free_tier: FREE_TIER_DISABLED,
    stats: { throughput: 700, availability: 1400, maintenance_cost: 150, sla_penalty: 400 },
    effect_text: '',
    ...baseEffects,
    restriction: 'unlimited',
    is_active: true,
    created_at: mockTs,
    updated_at: mockTs,
    ...overrides,
  }
}

function makeDataCard(overrides?: Partial<CardDefinition>): CardDefinition {
  return {
    card_id: 'SH-0201',
    card_name: 'Test Database',
    resource_label: 'Database',
    faction: 'Tenki',
    // 旧 'Database' 値は新 schema で card_type='DataResource' + subtype='Database' に分割された。
    card_type: 'DataResource',
    subtype: 'Database',
    deploy_turns: 2,
    resizable: false,
    elastic: true,
    free_tier: FREE_TIER_DISABLED,
    stats: { yield: 500, availability: 1300, maintenance_cost: 100, sla_penalty: 300 },
    effect_text: '**Data Shield:** Reduces damage by 200',
    ...baseEffects,
    restriction: 'unlimited',
    is_active: true,
    created_at: mockTs,
    updated_at: mockTs,
    ...overrides,
  }
}

function makeResource(overrides?: Partial<DeployedResource>): DeployedResource {
  return {
    instanceID: 'inst-1',
    cardID: 'SH-0101',
    artNo: 0,
    rank: 'small',
    instanceFamily: '',
    currentAV: 300,
    maxAV: 500,
    currentTP: 450,
    maxTP: 700,
    currentYield: 0,
    maxYield: 0,
    damage: 200,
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

// ---------------------------------------------------------------------------
// テスト
// ---------------------------------------------------------------------------

describe('isDBType', () => {
  it('returns true for Data + Database subtype', () => {
    expect(isDBType('DataResource', 'Database')).toBe(true)
  })
  it('returns true for Data + ObjectStorage subtype', () => {
    expect(isDBType('DataResource', 'ObjectStorage')).toBe(true)
  })
  it('returns true for Data + CacheDB subtype', () => {
    expect(isDBType('DataResource', 'CacheDB')).toBe(true)
  })
  it('returns false for Compute', () => {
    expect(isDBType('Compute')).toBe(false)
  })
  it('returns false for Data without subtype', () => {
    expect(isDBType('DataResource')).toBe(false)
  })
})

describe('resolveStatsType', () => {
  it('returns full for Compute', () => {
    expect(resolveStatsType('Compute')).toBe('full')
  })
  it('returns full for Data', () => {
    expect(resolveStatsType('DataResource')).toBe('full')
  })
  it('returns attach for Attachment', () => {
    expect(resolveStatsType('Attachment')).toBe('attach')
  })
  it('returns none for Strategy', () => {
    expect(resolveStatsType('Strategy')).toBe('none')
  })
  it('returns none for Platform', () => {
    expect(resolveStatsType('Platform')).toBe('none')
  })
})

describe('resolveLabel', () => {
  it('uses resource_label when available', () => {
    const card = makeComputeCard({ resource_label: 'EC2' })
    expect(resolveLabel(card)).toBe('EC2')
  })
  it('falls back to card_type when resource_label is empty', () => {
    const card = makeComputeCard({ resource_label: '' })
    expect(resolveLabel(card)).toBe('Compute')
  })
})

describe('parseEffectText', () => {
  it('returns no-effect for empty string', () => {
    expect(parseEffectText('')).toEqual([{ title: null, body: '\u2014' }])
  })
  it('returns no-effect for dash', () => {
    expect(parseEffectText('\u2014')).toEqual([{ title: null, body: '\u2014' }])
  })
  it('parses title:body format', () => {
    expect(parseEffectText('**Firewall:** Blocks 100 damage')).toEqual([
      { title: 'Firewall', body: 'Blocks 100 damage' },
    ])
  })
  it('returns body-only for plain text', () => {
    expect(parseEffectText('Simple effect text')).toEqual([
      { title: null, body: 'Simple effect text' },
    ])
  })
})

describe('toCardSVGData', () => {
  it('converts ComputeStats card correctly', () => {
    const card = makeComputeCard()
    const data = toCardSVGData(card)
    expect(data.id).toBe('SH-0101')
    expect(data.name).toBe('Test Compute')
    expect(data.faction).toBe('SHE')
    expect(data.statsType).toBe('full')
    expect(data.isDB).toBe(false)
    expect(data.tp).toBe(700)
    expect(data.av).toBe(1400)
    expect(data.maintenance).toBe(150)
    expect(data.sla).toBe(400)
    expect(data.deploy).toBe(1)
    expect(data.resizable).toBe(true)
    expect(data.elastic).toBe(false)
  })

  it('converts DataStats card correctly (yield as tp)', () => {
    const card = makeDataCard()
    const data = toCardSVGData(card)
    expect(data.isDB).toBe(true)
    expect(data.tp).toBe(500)
    expect(data.av).toBe(1300)
    expect(data.faction).toBe('Tenki')
  })

  it('parses effect_text', () => {
    const card = makeDataCard()
    const data = toCardSVGData(card)
    expect(data.effects[0]!.title).toBe('Data Shield')
    expect(data.effects[0]!.body).toBe('Reduces damage by 200')
  })

  it('maps unknown faction to Neutral', () => {
    const card = makeComputeCard({ faction: 'UnknownFaction' })
    const data = toCardSVGData(card)
    expect(data.faction).toBe('Neutral')
  })
})

describe('overrideWithDeployed', () => {
  it('overrides tp and av with live values for compute card', () => {
    const data = toCardSVGData(makeComputeCard())
    const res = makeResource({ currentTP: 450, currentAV: 300 })
    const overridden = overrideWithDeployed(data, res)
    expect(overridden.tp).toBe(450)
    expect(overridden.av).toBe(300)
  })

  it('uses currentYield for DB cards', () => {
    const data = toCardSVGData(makeDataCard())
    const res = makeResource({ currentYield: 350, currentAV: 800 })
    const overridden = overrideWithDeployed(data, res)
    expect(overridden.tp).toBe(350)
    expect(overridden.av).toBe(800)
  })

  it('does not mutate original data', () => {
    const data = toCardSVGData(makeComputeCard())
    const originalTp = data.tp
    overrideWithDeployed(data, makeResource({ currentTP: 999 }))
    expect(data.tp).toBe(originalTp)
  })
})

describe('calcMaxStats', () => {
  it('returns max tp and av across cards', () => {
    const cards = [makeComputeCard(), makeDataCard()]
    const { maxTp, maxAv } = calcMaxStats(cards)
    expect(maxTp).toBe(700)
    expect(maxAv).toBe(1400)
  })

  it('returns 1 for empty array', () => {
    const { maxTp, maxAv } = calcMaxStats([])
    expect(maxTp).toBe(1)
    expect(maxAv).toBe(1)
  })
})
