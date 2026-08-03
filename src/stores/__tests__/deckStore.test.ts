import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useDeckStore } from '@/stores/deckStore'
import type { Deck, DeckCreateRequest } from '@/types/card'

const DECKS_PATH = '*/api/v1/cards/decks'
const DECK_PATH = '*/api/v1/cards/decks/:id'

const mockDeckCards = [
  { player_id: 'player-1', deck_id: 1, card_id: 'SH-0001', art_no: 0, count: 3 },
  { player_id: 'player-1', deck_id: 1, card_id: 'SH-0002', art_no: 0, count: 2 },
  { player_id: 'player-1', deck_id: 1, card_id: 'SH-0003', art_no: 0, count: 3 },
]

const mockDeck: Deck = {
  player_id: 'player-1',
  deck_id: 1,
  deck_name: 'Test Deck',
  faction: 'SHE',
  product_id: 'PD-TEST-A',
  routine_id: 'IN-TEST-R1',
  special_id: 'IN-TEST-S1',
  is_valid: true,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  deck_cards: mockDeckCards,
}

/** メタ情報を含む有効なデッキ作成リクエスト (0.2 契約)。テストごとに cards を差し替える。 */
const baseCreateRequest: DeckCreateRequest = {
  deck_name: 'Test Deck',
  faction: 'SHE',
  product_id: 'PD-TEST-A',
  routine_id: 'IN-TEST-R1',
  special_id: 'IN-TEST-S1',
  cards: [],
}

const mockDeckExpanded = {
  ...mockDeck,
  card_ids: ['SH-0001', 'SH-0001', 'SH-0001', 'SH-0002', 'SH-0002', 'SH-0003', 'SH-0003', 'SH-0003'],
}

describe('デッキストア', () => {
  beforeEach(() => {
    useDeckStore.setState({
      decks: [],
      isLoading: false,
    })
  })

  it('初期状態ではデッキ一覧が空で、読み込み中でない', () => {
    const state = useDeckStore.getState()
    expect(state.decks).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('デッキ一覧の取得', () => {
    it('サーバ応答が deck_id 順でなくても、一覧は deck_id の昇順に並ぶ', async () => {
      const unordered = [3, 1, 2].map((id) => ({ ...mockDeck, deck_id: id }))
      server.use(http.get(DECKS_PATH, () => HttpResponse.json(unordered)))

      await useDeckStore.getState().fetchDecks()

      expect(useDeckStore.getState().decks.map((d) => d.deck_id)).toEqual([1, 2, 3])
    })

    it('取得に成功すると、読み込み中を経てデッキ一覧に反映される', async () => {
      server.use(http.get(DECKS_PATH, () => HttpResponse.json([mockDeck])))

      const promise = useDeckStore.getState().fetchDecks()
      expect(useDeckStore.getState().isLoading).toBe(true)

      await promise
      expect(useDeckStore.getState().isLoading).toBe(false)
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })

    it('取得に失敗すると、読み込みが終わりデッキ一覧は空のまま', async () => {
      server.use(http.get(DECKS_PATH, () => new HttpResponse(null, { status: 500 })))

      await useDeckStore.getState().fetchDecks()
      expect(useDeckStore.getState().isLoading).toBe(false)
      expect(useDeckStore.getState().decks).toEqual([])
    })
  })

  describe('デッキの作成', () => {
    it('作成に成功すると、デッキ一覧に追加される', async () => {
      server.use(http.post(DECKS_PATH, () => HttpResponse.json(mockDeck, { status: 201 })))

      const result = await useDeckStore.getState().createDeck({
        ...baseCreateRequest,
        cards: mockDeckCards,
      })

      expect(result).toEqual(mockDeckExpanded)
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })

    it('作成時に陣営・商品・施策の指定を送信する', async () => {
      let capturedBody: unknown
      server.use(
        http.post(DECKS_PATH, async ({ request }) => {
          capturedBody = await request.json()
          return HttpResponse.json(mockDeck, { status: 201 })
        }),
      )

      await useDeckStore.getState().createDeck({ ...baseCreateRequest, cards: [] })

      expect(capturedBody).toEqual(
        expect.objectContaining({
          faction: 'SHE',
          product_id: 'PD-TEST-A',
          routine_id: 'IN-TEST-R1',
          special_id: 'IN-TEST-S1',
        }),
      )
    })

    it('作成に失敗すると、デッキ一覧は変わらない', async () => {
      server.use(http.post(DECKS_PATH, () => new HttpResponse(null, { status: 400 })))

      const result = await useDeckStore.getState().createDeck({ ...baseCreateRequest, cards: [] })

      expect(result).toBeNull()
      expect(useDeckStore.getState().decks).toEqual([])
    })
  })

  describe('デッキの更新', () => {
    beforeEach(() => {
      useDeckStore.setState({ decks: [mockDeckExpanded] })
    })

    it('更新に成功すると、該当デッキが一覧上で更新される', async () => {
      const updatedDeck = { ...mockDeck, deck_name: 'Updated Deck' }
      server.use(http.put(DECK_PATH, () => HttpResponse.json(updatedDeck)))

      const result = await useDeckStore.getState().updateDeck(1, {
        ...baseCreateRequest,
        deck_name: 'Updated Deck',
        cards: mockDeckCards,
      })

      expect(result).toEqual({ ...mockDeckExpanded, deck_name: 'Updated Deck' })
      expect(useDeckStore.getState().decks[0]!.deck_name).toBe('Updated Deck')
    })

    it('更新に失敗すると、デッキ一覧は変わらない', async () => {
      server.use(http.put(DECK_PATH, () => new HttpResponse(null, { status: 500 })))

      const result = await useDeckStore.getState().updateDeck(1, {
        ...baseCreateRequest,
        deck_name: 'Updated Deck',
        cards: [],
      })

      expect(result).toBeNull()
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })

    it('存在しないデッキ ID を更新すると、一覧は変わらない', async () => {
      server.use(http.put(DECK_PATH, () =>
        HttpResponse.json({ ...mockDeck, deck_id: 99, deck_name: 'Updated Deck' }),
      ))

      await useDeckStore.getState().updateDeck(99, {
        ...baseCreateRequest,
        deck_name: 'Updated Deck',
        cards: mockDeckCards,
      })

      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })
  })

  describe('デッキの削除', () => {
    beforeEach(() => {
      useDeckStore.setState({ decks: [mockDeckExpanded] })
    })

    it('削除に成功すると、一覧から該当デッキが消える', async () => {
      server.use(http.delete(DECK_PATH, () => HttpResponse.json(null)))

      const result = await useDeckStore.getState().deleteDeck(1)

      expect(result).toBe(true)
      expect(useDeckStore.getState().decks).toEqual([])
    })

    it('削除に失敗すると、デッキ一覧は変わらない', async () => {
      server.use(http.delete(DECK_PATH, () => new HttpResponse(null, { status: 500 })))

      const result = await useDeckStore.getState().deleteDeck(1)

      expect(result).toBe(false)
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })

    it('存在しないデッキ ID を削除すると、一覧は変わらず true が返る', async () => {
      server.use(http.delete(DECK_PATH, () => HttpResponse.json(null)))

      const result = await useDeckStore.getState().deleteDeck(99)

      expect(result).toBe(true)
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })
  })

  describe('取得したデッキのカード ID 展開', () => {
    it('deck_cards を枚数ぶん並べたカード ID 配列に展開する', async () => {
      server.use(
        http.get(DECKS_PATH, () =>
          HttpResponse.json([{
            ...mockDeck,
            deck_cards: [
              { player_id: 'player-1', deck_id: 1, card_id: 'SH-0001', art_no: 0, count: 3 },
              { player_id: 'player-1', deck_id: 1, card_id: 'SH-0002', art_no: 0, count: 2 },
            ],
          }]),
        ),
      )

      await useDeckStore.getState().fetchDecks()
      const deck = useDeckStore.getState().decks[0]!
      expect(deck.card_ids).toEqual(['SH-0001', 'SH-0001', 'SH-0001', 'SH-0002', 'SH-0002'])
    })

    it('取得したデッキに既にカード ID 配列があれば、上書きしない', async () => {
      const deckWithCardIds = {
        ...mockDeck,
        card_ids: ['NT-0001', 'NT-0002', 'NT-0003'],
      }
      server.use(http.get(DECKS_PATH, () => HttpResponse.json([deckWithCardIds])))

      await useDeckStore.getState().fetchDecks()
      const deck = useDeckStore.getState().decks[0]!
      expect(deck.card_ids).toEqual(['NT-0001', 'NT-0002', 'NT-0003'])
    })

    it('card_ids も deck_cards も無いデッキは、そのまま保持される', async () => {
      const { deck_cards: _deckCards, ...deckWithoutCards } = mockDeck
      server.use(http.get(DECKS_PATH, () => HttpResponse.json([deckWithoutCards])))

      await useDeckStore.getState().fetchDecks()
      const deck = useDeckStore.getState().decks[0]!
      expect(deck.card_ids).toBeUndefined()
      expect(deck.deck_cards).toBeUndefined()
    })

    it('枚数 0 のエントリは、展開結果に現れない', async () => {
      server.use(http.get(DECKS_PATH, () => HttpResponse.json([{
        ...mockDeck,
        deck_cards: [
          { player_id: 'player-1', deck_id: 1, card_id: 'TST-0001', art_no: 0, count: 0 },
          { player_id: 'player-1', deck_id: 1, card_id: 'TST-0002', art_no: 0, count: 2 },
        ],
      }])))

      await useDeckStore.getState().fetchDecks()
      const deck = useDeckStore.getState().decks[0]!
      expect(deck.card_ids).toEqual(['TST-0002', 'TST-0002'])
    })
  })
})
