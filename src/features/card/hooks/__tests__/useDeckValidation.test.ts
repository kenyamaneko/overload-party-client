import '@/i18n'
import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useDeckValidation } from '../useDeckValidation'
import { useCardStore } from '@/stores/cardStore'
import type { PlayerCardWithDef } from '@/types/card'

function makeOwnedCard(overrides: Partial<PlayerCardWithDef> & { card_id: string }): PlayerCardWithDef {
  return {
    art_no: 0,
    count: 1,
    card_name: overrides.card_id,
    resource_label: 'Compute',
    faction: 'SHE',
    card_type: 'Compute',
    deploy_turns: 1,
    resizable: true,
    elastic: false,
    stats: { throughput: 100, availability: 200, maintenance_cost: 10, sla_penalty: 20 },
    restriction: 'unlimited',
    ...overrides,
  }
}

// unlimited 制限 (最大3枚) のフィラーカードを29種、所持2枚ずつ用意する。
// 各1枚だけデッキに入れるので枚数境界テストで所持枚数・制限枚数エラーが
// 混入しない。
const FILLER_IDS = Array.from({ length: 29 }, (_, i) => `D-${String(i + 1).padStart(2, '0')}`)
const LIMITED_ID = 'D-LIMITED'
const CARD_A = FILLER_IDS[0]!

const ownedFixture: PlayerCardWithDef[] = [
  ...FILLER_IDS.map((id) => makeOwnedCard({ card_id: id, card_name: id, restriction: 'unlimited', count: 2 })),
  makeOwnedCard({ card_id: LIMITED_ID, card_name: 'Limited Card', restriction: 'limited', count: 5 }),
]

// フィラー29種 + limited カード1枚で、枚数上限に抵触しない30枚の正当なデッキ。
const VALID_DECK_30 = [...FILLER_IDS, LIMITED_ID]

describe('デッキ検証', () => {
  beforeEach(() => {
    useCardStore.setState({ ownedCards: ownedFixture })
  })

  describe('デッキ枚数の境界 (30枚)', () => {
    it('30枚ちょうどのとき、isValid が true で errors が空になる', () => {
      const { result } = renderHook(() => useDeckValidation(VALID_DECK_30))
      expect(result.current.isValid).toBe(true)
      expect(result.current.errors).toEqual([])
    })

    it('29枚のとき、枚数エラーが返る', () => {
      const { result } = renderHook(() => useDeckValidation(VALID_DECK_30.slice(0, 29)))
      expect(result.current.isValid).toBe(false)
      expect(result.current.errors).toEqual(['デッキは30枚である必要があります（現在29枚）'])
    })

    it('31枚のとき、枚数エラーが返る', () => {
      const deck = [...VALID_DECK_30, CARD_A]
      const { result } = renderHook(() => useDeckValidation(deck))
      expect(result.current.isValid).toBe(false)
      expect(result.current.errors).toEqual(['デッキは30枚である必要があります（現在31枚）'])
    })
  })

  it('所持していないカード ID を含むとき、不明なカードのエラーが返る', () => {
    const deck = [...FILLER_IDS.slice(0, 29), 'ZZ-9999']
    const { result } = renderHook(() => useDeckValidation(deck))
    expect(result.current.isValid).toBe(false)
    expect(result.current.errors).toContain('不明なカード ZZ-9999')
  })

  it('所持枚数を超えて投入すると、所持枚数エラーが返る', () => {
    // D-01 (所持2枚) を3枚投入する。unlimited の制限枚数(3)は超えないため
    // 所持枚数エラーのみを切り分けて検証できる。
    const deck = [...FILLER_IDS.slice(0, 27), CARD_A, CARD_A, LIMITED_ID]
    const { result } = renderHook(() => useDeckValidation(deck))
    expect(result.current.isValid).toBe(false)
    expect(result.current.errors).toContain('D-01: 所持2枚ですがデッキに3枚あります')
  })

  it('制限区分の投入上限 (limited: 1枚) を超えて投入すると、制限枚数エラーが返る', () => {
    // 上限枚数 (1枚) ちょうどのケースは「30枚ちょうど」テストの VALID_DECK_30 で
    // isValid=true・errors=[] を確認済みのため、超過側のみを切り分けて検証する。
    const deck = [...FILLER_IDS.slice(0, 28), LIMITED_ID, LIMITED_ID]
    const { result } = renderHook(() => useDeckValidation(deck))
    expect(result.current.isValid).toBe(false)
    expect(result.current.errors).toContain('Limited Card: 最大1枚 (limited)')
  })
})
