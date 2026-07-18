import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { renderHook, waitFor, act } from '@testing-library/react'
import { server } from '@/test/mocks/server'
import { useCardList } from '../useCardList'
import { useCardStore } from '@/stores/cardStore'
import type { CardDefinition } from '@kenyamaneko/overload-party-api-card'
import type { PlayerCardWithDef } from '@/types/card'

const ALL_CARDS_PATH = '*/api/v1/cards/cards/with-ownership'
const OWNED_CARDS_PATH = '*/api/v1/cards/cards'

const mockTs = '2026-01-01T00:00:00Z'
const baseEffects = {
  effects: {},
  passive_effects: [],
  platform_effects: [],
  attachment_effects: [],
}
const FREE_TIER_DISABLED = 0

function makeCard(overrides: Partial<CardDefinition>): CardDefinition {
  return {
    card_id: 'SH-0001',
    card_name: 'Base Card',
    resource_label: 'Compute',
    faction: 'SHE',
    card_type: 'Compute',
    deploy_turns: 1,
    resizable: true,
    elastic: false,
    free_tier: FREE_TIER_DISABLED,
    stats: { throughput: 100, availability: 200, maintenance_cost: 10, sla_penalty: 20 },
    effect_text: '',
    ...baseEffects,
    restriction: 'unlimited',
    is_active: true,
    created_at: mockTs,
    updated_at: mockTs,
    ...overrides,
  }
}

function makeOwned(cardId: string, count: number): PlayerCardWithDef {
  return {
    card_id: cardId,
    art_no: 0,
    count,
    card_name: 'Owned',
    resource_label: 'Compute',
    faction: 'SHE',
    card_type: 'Compute',
    deploy_turns: 1,
    resizable: true,
    elastic: false,
    stats: { throughput: 100, availability: 200, maintenance_cost: 10, sla_penalty: 20 },
    restriction: 'unlimited',
  }
}

function mockCardEndpoints(allCards: CardDefinition[], ownedCards: PlayerCardWithDef[] = []) {
  server.use(
    http.get(ALL_CARDS_PATH, () => HttpResponse.json(allCards)),
    http.get(OWNED_CARDS_PATH, () => HttpResponse.json(ownedCards)),
  )
}

async function renderLoadedCardList() {
  const hook = renderHook(() => useCardList())
  await waitFor(() => expect(useCardStore.getState().allCards.length).toBeGreaterThan(0))
  return hook
}

describe('カード一覧の絞り込み・並べ替え', () => {
  beforeEach(() => {
    useCardStore.setState({ allCards: [], ownedCards: [], isLoading: false })
  })

  describe('陣営フィルタ', () => {
    it('faction を指定すると、その陣営のカードのみに絞り込まれる', async () => {
      mockCardEndpoints([
        makeCard({ card_id: 'A-001', faction: 'SHE' }),
        makeCard({ card_id: 'B-001', faction: 'Tenki' }),
        makeCard({ card_id: 'C-001', faction: 'SHE' }),
      ])
      const { result } = await renderLoadedCardList()

      act(() => result.current.setFactionFilter('SHE'))

      expect(result.current.cards.map((c) => c.card_id).sort()).toEqual(['A-001', 'C-001'])
    })
  })

  describe('カード種別フィルタ', () => {
    it('card_type を指定すると、その種別のカードのみに絞り込まれる', async () => {
      mockCardEndpoints([
        makeCard({ card_id: 'A-001', card_type: 'Compute' }),
        makeCard({ card_id: 'B-001', card_type: 'DataResource' }),
      ])
      const { result } = await renderLoadedCardList()

      act(() => result.current.setTypeFilter('DataResource'))

      expect(result.current.cards.map((c) => c.card_id)).toEqual(['B-001'])
    })
  })

  describe('所持フィルタ', () => {
    it('owned を指定すると、所持しているカードのみに絞り込まれる', async () => {
      mockCardEndpoints(
        [makeCard({ card_id: 'A-001' }), makeCard({ card_id: 'B-001' })],
        [makeOwned('A-001', 1)],
      )
      const { result } = await renderLoadedCardList()

      act(() => result.current.setOwnershipFilter('owned'))

      expect(result.current.cards.map((c) => c.card_id)).toEqual(['A-001'])
    })

    it('not_owned を指定すると、所持していないカードのみに絞り込まれる', async () => {
      mockCardEndpoints(
        [makeCard({ card_id: 'A-001' }), makeCard({ card_id: 'B-001' })],
        [makeOwned('A-001', 1)],
      )
      const { result } = await renderLoadedCardList()

      act(() => result.current.setOwnershipFilter('not_owned'))

      expect(result.current.cards.map((c) => c.card_id)).toEqual(['B-001'])
    })
  })

  describe('検索フィルタ', () => {
    it('カード名の部分一致で絞り込まれる', async () => {
      mockCardEndpoints([
        makeCard({ card_id: 'A-001', card_name: 'Alpha Server' }),
        makeCard({ card_id: 'B-001', card_name: 'Bravo Storage' }),
      ])
      const { result } = await renderLoadedCardList()

      act(() => result.current.setSearchQuery('ALPHA'))

      expect(result.current.cards.map((c) => c.card_id)).toEqual(['A-001'])
    })

    it('効果テキストの部分一致でも絞り込まれる', async () => {
      mockCardEndpoints([
        makeCard({ card_id: 'A-001', card_name: 'Alpha', effect_text: 'Blocks incoming damage' }),
        makeCard({ card_id: 'B-001', card_name: 'Bravo', effect_text: 'Heals allies' }),
      ])
      const { result } = await renderLoadedCardList()

      act(() => result.current.setSearchQuery('damage'))

      expect(result.current.cards.map((c) => c.card_id)).toEqual(['A-001'])
    })
  })

  describe('並べ替え', () => {
    it('name を指定すると、カード名の昇順に並ぶ', async () => {
      mockCardEndpoints([
        makeCard({ card_id: 'A-001', card_name: 'Charlie' }),
        makeCard({ card_id: 'B-001', card_name: 'Alpha' }),
        makeCard({ card_id: 'C-001', card_name: 'Bravo' }),
      ])
      const { result } = await renderLoadedCardList()

      act(() => result.current.setSortKey('name'))

      expect(result.current.cards.map((c) => c.card_name)).toEqual(['Alpha', 'Bravo', 'Charlie'])
    })

    it('cost を指定すると、deploy_turns の昇順に並ぶ', async () => {
      mockCardEndpoints([
        makeCard({ card_id: 'A-001', deploy_turns: 3 }),
        makeCard({ card_id: 'B-001', deploy_turns: 1 }),
        makeCard({ card_id: 'C-001', deploy_turns: 2 }),
      ])
      const { result } = await renderLoadedCardList()

      act(() => result.current.setSortKey('cost'))

      expect(result.current.cards.map((c) => c.card_id)).toEqual(['B-001', 'C-001', 'A-001'])
    })

    it('throughput を指定すると、throughput または yield の降順に並ぶ', async () => {
      mockCardEndpoints([
        makeCard({ card_id: 'A-001', card_type: 'Compute', stats: { throughput: 100, availability: 1, maintenance_cost: 1, sla_penalty: 1 } }),
        makeCard({ card_id: 'B-001', card_type: 'DataResource', stats: { yield: 300, availability: 1, maintenance_cost: 1, sla_penalty: 1 } }),
        makeCard({ card_id: 'C-001', card_type: 'Compute', stats: { throughput: 200, availability: 1, maintenance_cost: 1, sla_penalty: 1 } }),
      ])
      const { result } = await renderLoadedCardList()

      act(() => result.current.setSortKey('throughput'))

      expect(result.current.cards.map((c) => c.card_id)).toEqual(['B-001', 'C-001', 'A-001'])
    })

    it('指定なし (既定) のとき、card_id の昇順に並ぶ', async () => {
      mockCardEndpoints([
        makeCard({ card_id: 'C-001' }),
        makeCard({ card_id: 'A-001' }),
        makeCard({ card_id: 'B-001' }),
      ])
      const { result } = await renderLoadedCardList()

      expect(result.current.cards.map((c) => c.card_id)).toEqual(['A-001', 'B-001', 'C-001'])
    })
  })
})
