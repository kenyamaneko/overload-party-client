import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { renderHook, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { server } from '@/test/mocks/server'
import { useDeckEdit } from '../useDeckEdit'
import { useDeckStore } from '@/stores/deckStore'
import { useCardStore } from '@/stores/cardStore'
import { useProductStore } from '@/stores/productStore'
import type { Deck, PlayerCardWithDef } from '@/types/card'
import type { CardDefinition, Product } from '@kenyamaneko/overload-party-api-card'

const MY_FACTIONS_PATH = '*/api/v1/account/me/factions'

// このテストは deckId=null (新規作成) の枚数操作のみを対象とするため、
// decks/products は fetch をスキップさせるダミー1件で足りる。
const DUMMY_DECK: Deck = {
  player_id: 'dummy-player',
  deck_id: 999,
  deck_name: 'Dummy Deck',
  faction: 'SHE',
  product_id: 'PD-DUMMY',
  routine_id: 'IN-DUMMY-R',
  special_id: 'IN-DUMMY-S',
  is_valid: false,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
}

const DUMMY_PRODUCT: Product = {
  product_id: 'PD-DUMMY',
  faction: 'SHE',
  product_name: 'Dummy Product',
  is_active: true,
  initiatives: [],
}

function makeOwnedCard(overrides: Partial<PlayerCardWithDef> & { card_id: string }): PlayerCardWithDef {
  return {
    art_no: 0,
    count: 3,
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

const DUMMY_CARD_DEF: CardDefinition = {
  card_id: 'DUMMY-001',
  card_name: 'Dummy',
  resource_label: 'Compute',
  faction: 'SHE',
  card_type: 'Compute',
  deploy_turns: 1,
  resizable: true,
  elastic: false,
  free_tier: 0,
  stats: { throughput: 1, availability: 1, maintenance_cost: 1, sla_penalty: 1 },
  effect_text: '',
  effects: {},
  passive_effects: [],
  platform_effects: [],
  attachment_effects: [],
  restriction: 'unlimited',
  is_active: true,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
}

// 30 枚上限に達するまでの枚数境界を検証するための、unlimited (最大3枚) の
// 個別カード ID。1枚ずつ入れて合計枚数を積み上げる。
const FILLER_IDS = Array.from({ length: 30 }, (_, i) => `D-${String(i + 1).padStart(2, '0')}`)
const LIMITED_ID = 'D-LIMITED'
const CARD_A = FILLER_IDS[0]!
const CARD_30TH = FILLER_IDS[29]!

function renderDeckEdit() {
  return renderHook(() => useDeckEdit(null), { wrapper: MemoryRouter })
}

describe('デッキ編集の枚数操作', () => {
  beforeEach(() => {
    server.use(http.get(MY_FACTIONS_PATH, () => HttpResponse.json({ factions: ['SHE'] })))
    useDeckStore.setState({ decks: [DUMMY_DECK] })
    useCardStore.setState({
      allCards: [DUMMY_CARD_DEF],
      ownedCards: [
        ...FILLER_IDS.map((id) => makeOwnedCard({ card_id: id, restriction: 'unlimited' })),
        makeOwnedCard({ card_id: LIMITED_ID, restriction: 'limited' }),
      ],
    })
    useProductStore.setState({ products: [DUMMY_PRODUCT], isLoading: false })
  })

  it('同じカードを2回追加すると、枚数がまとまった1エントリになる', () => {
    const { result } = renderDeckEdit()

    act(() => result.current.addCard(CARD_A))
    act(() => result.current.addCard(CARD_A))

    expect(result.current.countInDeck(CARD_A)).toBe(2)
    expect(result.current.deckEntries).toEqual([{ cardId: CARD_A, count: 2 }])
  })

  describe('合計枚数の上限境界 (30枚)', () => {
    it('29枚のとき、別のカードを追加できる', () => {
      const { result } = renderDeckEdit()

      act(() => {
        for (const id of FILLER_IDS.slice(0, 29)) result.current.addCard(id)
      })

      expect(result.current.totalCount).toBe(29)
      expect(result.current.canAdd(CARD_30TH)).toBe(true)
    })

    it('30枚のとき、これ以上追加できない', () => {
      const { result } = renderDeckEdit()

      act(() => {
        for (const id of FILLER_IDS) result.current.addCard(id)
      })

      expect(result.current.totalCount).toBe(30)
      expect(result.current.isFull).toBe(true)
      expect(result.current.canAdd(LIMITED_ID)).toBe(false)
    })
  })

  describe('制限区分による投入上限 (limited: 1枚)', () => {
    it('未投入のとき、追加できる', () => {
      const { result } = renderDeckEdit()
      expect(result.current.canAdd(LIMITED_ID)).toBe(true)
    })

    it('上限枚数 (1枚) 投入済みのとき、デッキが満杯でなくても追加できない', () => {
      const { result } = renderDeckEdit()

      act(() => result.current.addCard(LIMITED_ID))

      expect(result.current.isFull).toBe(false)
      expect(result.current.canAdd(LIMITED_ID)).toBe(false)
    })
  })

  describe('カードの削除', () => {
    it('枚数が2枚のとき削除すると、1枚に減りエントリは残る', () => {
      const { result } = renderDeckEdit()
      act(() => result.current.addCard(CARD_A))
      act(() => result.current.addCard(CARD_A))

      act(() => result.current.removeCard(CARD_A))

      expect(result.current.countInDeck(CARD_A)).toBe(1)
      expect(result.current.deckEntries).toEqual([{ cardId: CARD_A, count: 1 }])
    })

    it('枚数が1枚のとき削除すると、エントリごと消える', () => {
      const { result } = renderDeckEdit()
      act(() => result.current.addCard(CARD_A))

      act(() => result.current.removeCard(CARD_A))

      expect(result.current.countInDeck(CARD_A)).toBe(0)
      expect(result.current.deckEntries).toEqual([])
    })
  })
})
