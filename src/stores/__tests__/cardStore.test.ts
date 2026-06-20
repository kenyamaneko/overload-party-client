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

describe('cardStore', () => {
  beforeEach(() => {
    useCardStore.setState({
      allCards: [],
      ownedCards: [],
      isLoading: false,
    })
    vi.clearAllMocks()
  })

  it('should have correct initial state', () => {
    const state = useCardStore.getState()
    expect(state.allCards).toEqual([])
    expect(state.ownedCards).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('fetchAllCards', () => {
    it('should set isLoading true then false, and update allCards on success', async () => {
      vi.mocked(api.getAllCards).mockResolvedValue({ ok: true, data: mockAllCards, status: 200 })

      const promise = useCardStore.getState().fetchAllCards()
      expect(useCardStore.getState().isLoading).toBe(true)

      await promise
      expect(useCardStore.getState().isLoading).toBe(false)
      expect(useCardStore.getState().allCards).toEqual(mockAllCards)
    })

    it('should set isLoading false and keep allCards empty on failure', async () => {
      vi.mocked(api.getAllCards).mockResolvedValue({ ok: false, error: 'Network error', status: 0 })

      await useCardStore.getState().fetchAllCards()
      expect(useCardStore.getState().isLoading).toBe(false)
      expect(useCardStore.getState().allCards).toEqual([])
    })
  })

  describe('fetchOwnedCards', () => {
    it('should update ownedCards on success', async () => {
      vi.mocked(api.getOwnedCards).mockResolvedValue({ ok: true, data: mockOwnedCards, status: 200 })

      await useCardStore.getState().fetchOwnedCards()
      expect(useCardStore.getState().ownedCards).toEqual(mockOwnedCards)
    })

    it('should keep ownedCards empty on failure', async () => {
      vi.mocked(api.getOwnedCards).mockResolvedValue({ ok: false, error: 'Server error', status: 500 })

      await useCardStore.getState().fetchOwnedCards()
      expect(useCardStore.getState().ownedCards).toEqual([])
    })
  })

  describe('isOwned', () => {
    beforeEach(() => {
      useCardStore.setState({ ownedCards: mockOwnedCards })
    })

    it('should return true when count > 0', () => {
      expect(useCardStore.getState().isOwned('SH-0001')).toBe(true)
    })

    it('should return false when count === 0', () => {
      expect(useCardStore.getState().isOwned('TK-0001')).toBe(false)
    })

    it('should return false for non-existent card_id', () => {
      expect(useCardStore.getState().isOwned('XX-9999')).toBe(false)
    })
  })

  describe('getOwnedCount', () => {
    beforeEach(() => {
      useCardStore.setState({ ownedCards: mockOwnedCards })
    })

    it('should sum counts across all art variants for the same card_id', () => {
      expect(useCardStore.getState().getOwnedCount('SH-0001')).toBe(4)
    })

    it('should return 0 for card_id with count 0', () => {
      expect(useCardStore.getState().getOwnedCount('TK-0001')).toBe(0)
    })

    it('should return 0 for non-existent card_id', () => {
      expect(useCardStore.getState().getOwnedCount('XX-9999')).toBe(0)
    })
  })

  describe('getOwnedCard', () => {
    beforeEach(() => {
      useCardStore.setState({ ownedCards: mockOwnedCards })
    })

    it('should return the first matching PlayerCardWithDef', () => {
      const card = useCardStore.getState().getOwnedCard('SH-0001')
      expect(card).toEqual(mockOwnedCards[0])
    })

    it('should return undefined for non-existent card_id', () => {
      const card = useCardStore.getState().getOwnedCard('XX-9999')
      expect(card).toBeUndefined()
    })
  })
})
