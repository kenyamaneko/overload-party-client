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

describe('DB系タイプ判定', () => {
  it.each(['Database', 'ObjectStorage', 'CacheDB'])('card_type が DataResource で subtype が %s のとき、DB系と判定される', (subtype) => {
    expect(isDBType('DataResource', subtype)).toBe(true)
  })

  it.each<[string, string]>([
    ['card_type が Compute のとき', 'Compute'],
    ['card_type が DataResource で subtype がないとき', 'DataResource'],
  ])('%s、DB系でないと判定される', (_given, cardType) => {
    expect(isDBType(cardType)).toBe(false)
  })
})

describe('stat 表示タイプの判定', () => {
  it.each<[string, string]>([
    ['Compute', 'full'],
    ['DataResource', 'full'],
    ['Attachment', 'attach'],
    ['Strategy', 'none'],
    ['Platform', 'none'],
    ['Reactive', 'none'],
    ['Incident', 'none'],
  ])('card_type が %s のとき、stat 表示タイプは %s になる', (cardType, expected) => {
    expect(resolveStatsType(cardType)).toBe(expected)
  })
})

describe('リソースラベルの解決', () => {
  it.each<[string, string, string]>([
    ['resource_label が "EC2" のとき、"EC2" になる', 'EC2', 'EC2'],
    ['resource_label が空文字のとき、card_type (Compute) にフォールバックする', '', 'Compute'],
  ])('%s', (_given, resourceLabel, expected) => {
    const card = makeComputeCard({ resource_label: resourceLabel })
    expect(resolveLabel(card)).toBe(expected)
  })
})

describe('効果テキストの解析', () => {
  it.each<[string, string]>([
    ['空文字のとき', ''],
    ['ダッシュ "—" のとき', '—'],
  ])('%s、効果なしとして扱う', (_given, input) => {
    expect(parseEffectText(input)).toEqual([{ title: null, body: '—' }])
  })

  it('"**Firewall:** Blocks 100 damage" のとき、タイトル "Firewall" と本文 "Blocks 100 damage" に分解する', () => {
    expect(parseEffectText('**Firewall:** Blocks 100 damage')).toEqual([
      { title: 'Firewall', body: 'Blocks 100 damage' },
    ])
  })

  it('タイトル記法のない平文のとき、タイトルは付かず本文に平文がそのまま入る', () => {
    expect(parseEffectText('Simple effect text')).toEqual([
      { title: null, body: 'Simple effect text' },
    ])
  })
})

describe('カード定義から SVG 表示データへの変換', () => {
  it('Compute カードを変換すると、ID・名前・陣営や各 stat が対応する値になる', () => {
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

  it('DataResource カードを変換すると、DB系と判定され yield が TP (500) に入る', () => {
    const card = makeDataCard()
    const data = toCardSVGData(card)
    expect(data.isDB).toBe(true)
    expect(data.tp).toBe(500)
    expect(data.av).toBe(1300)
    expect(data.faction).toBe('Tenki')
  })

  it('effect_text を解析して、効果のタイトルと本文に格納する', () => {
    const card = makeDataCard()
    const data = toCardSVGData(card)
    expect(data.effects[0]!.title).toBe('Data Shield')
    expect(data.effects[0]!.body).toBe('Reduces damage by 200')
  })

  it('faction が未知の値のとき、Neutral に変換される', () => {
    const card = makeComputeCard({ faction: 'UnknownFaction' })
    const data = toCardSVGData(card)
    expect(data.faction).toBe('Neutral')
  })

  it('stats に throughput も yield も無いカードを変換すると、エラーになる', () => {
    const card = makeComputeCard({
      stats: { availability: 100, maintenance_cost: 1, sla_penalty: 1 },
    })
    expect(() => toCardSVGData(card)).toThrow(
      /stats must have either throughput \(Compute\) or yield \(Data\) field/,
    )
  })

  it('stats の availability が数値でないと、エラーになる', () => {
    const card = makeComputeCard({
      stats: { throughput: 1, availability: 'high', maintenance_cost: 1, sla_penalty: 1 },
    })
    expect(() => toCardSVGData(card)).toThrow(/stats\.availability must be a number/)
  })

  it('stats の maintenance_cost が数値でないと、エラーになる', () => {
    const card = makeComputeCard({
      stats: { throughput: 1, availability: 100, maintenance_cost: 'low', sla_penalty: 1 },
    })
    expect(() => toCardSVGData(card)).toThrow(/stats\.maintenance_cost must be a number/)
  })

  it('stats の sla_penalty が数値でないと、エラーになる', () => {
    const card = makeComputeCard({
      stats: { throughput: 1, availability: 100, maintenance_cost: 1, sla_penalty: 'low' },
    })
    expect(() => toCardSVGData(card)).toThrow(/stats\.sla_penalty must be a number/)
  })
})

describe('配備中リソースの実値によるカードデータ上書き', () => {
  it('Compute カードのとき、TP と AV が配備中リソースの現在値 (450・300) で上書きされる', () => {
    const data = toCardSVGData(makeComputeCard())
    const res = makeResource({ currentTP: 450, currentAV: 300 })
    const overridden = overrideWithDeployed(data, res)
    expect(overridden.tp).toBe(450)
    expect(overridden.av).toBe(300)
  })

  it('DB カードのとき、TP が現在の yield (350)・AV が現在値 (800) で上書きされる', () => {
    const data = toCardSVGData(makeDataCard())
    const res = makeResource({ currentYield: 350, currentAV: 800 })
    const overridden = overrideWithDeployed(data, res)
    expect(overridden.tp).toBe(350)
    expect(overridden.av).toBe(800)
  })

  it('元のデータを変更しない (非破壊)', () => {
    const data = toCardSVGData(makeComputeCard())
    const originalTp = data.tp
    overrideWithDeployed(data, makeResource({ currentTP: 999 }))
    expect(data.tp).toBe(originalTp)
  })
})

describe('全カードの最大 stat の算出', () => {
  it.each<[string, CardDefinition[], number, number]>([
    ['複数枚のカードがあるとき、最大 TP 700・最大 AV 1400 になる', [makeComputeCard(), makeDataCard()], 700, 1400],
    ['空配列のとき、最大 TP 1・最大 AV 1 になる', [], 1, 1],
    [
      'TP が 1 のカードのみのとき、最大 TP 1・最大 AV 1 になる (下限 1 に張り付く)',
      [makeComputeCard({ stats: { throughput: 1, availability: 1, maintenance_cost: 1, sla_penalty: 1 } })],
      1,
      1,
    ],
    [
      'TP が 2 のカードのみのとき、最大 TP 2・最大 AV 2 になる',
      [makeComputeCard({ stats: { throughput: 2, availability: 2, maintenance_cost: 1, sla_penalty: 1 } })],
      2,
      2,
    ],
  ])('%s', (_given, cards, expectedMaxTp, expectedMaxAv) => {
    const { maxTp, maxAv } = calcMaxStats(cards)
    expect(maxTp).toBe(expectedMaxTp)
    expect(maxAv).toBe(expectedMaxAv)
  })
})
