import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useCardStore } from '@/stores/cardStore'
import { api } from '@/lib/api'

vi.mock('@/lib/api', () => ({
  api: {
    getAllCards: vi.fn(),
    getOwnedCards: vi.fn(),
  },
}))

// openapi で free_tier は int64 として公開されているため数値で表現する。
const FREE_TIER_DISABLED = 0

const mockAllCards = [
  {
    card_id: 'SH-0001',
    card_name: 'Card1',
    faction: 'SHE' as const,
    card_type: 'Compute' as const,
    resizable: true,
    elastic: false,
    deploy_turns: 400,
    elastic_increment: 0,
    free_tier: FREE_TIER_DISABLED,
    cost_per_request: 0,
    stats: { throughput: 700, availability: 1400, maintenance_cost: 150, sla_penalty: 400 },
    effect_text: '',
    // openapi で effects は opaque object として公開される。テストでは内容を assert していないので空オブジェクトで十分。
    effects: {},
    passive_effects: [],
    platform_effects: [],
    attachment_effects: [],
    restriction: 'unlimited' as const,
    is_active: true,
    resource_label: '',
    is_owned: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
]

// 旧 card_type='Database' は新 schema で card_type='DataResource' + subtype='Database' に分割された。
const mockOwnedCards = [
  { card_id: 'SH-0001', art_no: 0, count: 3, card_name: 'Card1', faction: 'SHE' as const, card_type: 'Compute' as const, resizable: true, elastic: false, deploy_turns: 400, stats: { throughput: 700, availability: 1400, maintenance_cost: 150, sla_penalty: 400 }, restriction: 'unlimited' as const, resource_label: '' },
  { card_id: 'SH-0001', art_no: 1, count: 1, card_name: 'Card1', faction: 'SHE' as const, card_type: 'Compute' as const, resizable: true, elastic: false, deploy_turns: 400, stats: { throughput: 700, availability: 1400, maintenance_cost: 150, sla_penalty: 400 }, restriction: 'unlimited' as const, resource_label: '' },
  { card_id: 'TK-0001', art_no: 0, count: 0, card_name: 'Card2', faction: 'Tenki' as const, card_type: 'DataResource' as const, subtype: 'Database', resizable: false, elastic: true, deploy_turns: 300, stats: { throughput: 500, availability: 1300, maintenance_cost: 100, sla_penalty: 300 }, restriction: 'unlimited' as const, resource_label: '' },
]

describe('カードストア', () => {
  beforeEach(() => {
    useCardStore.setState({
      allCards: [],
      ownedCards: [],
      isLoading: false,
    })
    vi.clearAllMocks()
  })

  it('初期状態は全カードと所持カードが空で、読み込み中でない', () => {
    const state = useCardStore.getState()
    expect(state.allCards).toEqual([])
    expect(state.ownedCards).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('全カードの取得', () => {
    it('取得に成功すると、読み込み中を経て全カードに反映される', async () => {
      vi.mocked(api.getAllCards).mockResolvedValue({ ok: true, data: mockAllCards, status: 200 })

      const promise = useCardStore.getState().fetchAllCards()
      expect(useCardStore.getState().isLoading).toBe(true)

      await promise
      expect(useCardStore.getState().isLoading).toBe(false)
      expect(useCardStore.getState().allCards).toEqual(mockAllCards)
    })

    it('取得に失敗すると、読み込みが終わり全カードは空のまま', async () => {
      vi.mocked(api.getAllCards).mockResolvedValue({ ok: false, error: 'Network error', status: 0 })

      await useCardStore.getState().fetchAllCards()
      expect(useCardStore.getState().isLoading).toBe(false)
      expect(useCardStore.getState().allCards).toEqual([])
    })
  })

  describe('所持カードの取得', () => {
    it('取得に成功すると、所持カードに反映される', async () => {
      vi.mocked(api.getOwnedCards).mockResolvedValue({ ok: true, data: mockOwnedCards, status: 200 })

      await useCardStore.getState().fetchOwnedCards()
      expect(useCardStore.getState().ownedCards).toEqual(mockOwnedCards)
    })

    it('取得に失敗すると、所持カードは空のまま', async () => {
      vi.mocked(api.getOwnedCards).mockResolvedValue({ ok: false, error: 'Server error', status: 500 })

      await useCardStore.getState().fetchOwnedCards()
      expect(useCardStore.getState().ownedCards).toEqual([])
    })
  })

  describe('所持判定', () => {
    beforeEach(() => {
      useCardStore.setState({ ownedCards: mockOwnedCards })
    })

    it.each<[string, string, boolean]>([
      ['所持枚数が 1 以上のとき、所持していると判定される', 'SH-0001', true],
      ['所持枚数が 0 のとき、所持していないと判定される', 'TK-0001', false],
      ['存在しないカードのとき、所持していないと判定される', 'XX-9999', false],
    ])('%s', (_scenario, cardId, expected) => {
      expect(useCardStore.getState().isOwned(cardId)).toBe(expected)
    })
  })

  describe('所持枚数の集計', () => {
    beforeEach(() => {
      useCardStore.setState({ ownedCards: mockOwnedCards })
    })

    it.each<[string, string, number]>([
      ['同じカードを複数の絵柄で所持するとき、絵柄ごとの枚数を合計する', 'SH-0001', 4],
      ['所持枚数が 0 のとき、0 枚になる', 'TK-0001', 0],
      ['存在しないカードのとき、0 枚になる', 'XX-9999', 0],
    ])('%s', (_scenario, cardId, expected) => {
      expect(useCardStore.getState().getOwnedCount(cardId)).toBe(expected)
    })
  })

  describe('所持カードの参照', () => {
    beforeEach(() => {
      useCardStore.setState({ ownedCards: mockOwnedCards })
    })

    it('同じカードを複数の絵柄で所持するとき、先頭の 1 件を取得できる', () => {
      const card = useCardStore.getState().getOwnedCard('SH-0001')
      expect(card).toEqual(mockOwnedCards[0])
    })

    it('存在しないカードは取得できない', () => {
      const card = useCardStore.getState().getOwnedCard('XX-9999')
      expect(card).toBeUndefined()
    })
  })
})
