import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useDeckStore } from '@/stores/deckStore'
import type { Deck, DeckCreateRequest } from '@/types/card'
import { api } from '@/lib/api'

vi.mock('@/lib/api', () => ({
  api: {
    getDecks: vi.fn(),
    createDeck: vi.fn(),
    updateDeck: vi.fn(),
    deleteDeck: vi.fn(),
  },
}))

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

describe('deckStore', () => {
  beforeEach(() => {
    useDeckStore.setState({
      decks: [],
      isLoading: false,
    })
    vi.clearAllMocks()
  })

  it('should have correct initial state', () => {
    const state = useDeckStore.getState()
    expect(state.decks).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('fetchDecks', () => {
    it('should update decks with card_ids expanded from deck_cards on success', async () => {
      vi.mocked(api.getDecks).mockResolvedValue({ ok: true, data: [mockDeck], status: 200 })

      const promise = useDeckStore.getState().fetchDecks()
      expect(useDeckStore.getState().isLoading).toBe(true)

      await promise
      expect(useDeckStore.getState().isLoading).toBe(false)
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })

    it('should set isLoading false and keep decks empty on failure', async () => {
      vi.mocked(api.getDecks).mockResolvedValue({ ok: false, error: 'Network error', status: 0 })

      await useDeckStore.getState().fetchDecks()
      expect(useDeckStore.getState().isLoading).toBe(false)
      expect(useDeckStore.getState().decks).toEqual([])
    })
  })

  describe('createDeck', () => {
    it('should add the new deck to decks on success', async () => {
      vi.mocked(api.createDeck).mockResolvedValue({ ok: true, data: mockDeck, status: 201 })

      const result = await useDeckStore.getState().createDeck({
        ...baseCreateRequest,
        cards: mockDeckCards,
      })

      expect(result).toEqual(mockDeckExpanded)
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })

    it('should send faction, product and initiative ids in the create request', async () => {
      vi.mocked(api.createDeck).mockResolvedValue({ ok: true, data: mockDeck, status: 201 })

      await useDeckStore.getState().createDeck({ ...baseCreateRequest, cards: [] })

      expect(api.createDeck).toHaveBeenCalledWith(
        expect.objectContaining({
          faction: 'SHE',
          product_id: 'PD-TEST-A',
          routine_id: 'IN-TEST-R1',
          special_id: 'IN-TEST-S1',
        }),
      )
    })

    it('should return null and not modify decks on failure', async () => {
      vi.mocked(api.createDeck).mockResolvedValue({ ok: false, error: 'Create failed', status: 400 })

      const result = await useDeckStore.getState().createDeck({ ...baseCreateRequest, cards: [] })

      expect(result).toBeNull()
      expect(useDeckStore.getState().decks).toEqual([])
    })
  })

  describe('updateDeck', () => {
    beforeEach(() => {
      useDeckStore.setState({ decks: [mockDeckExpanded] })
    })

    it('should update the matching deck on success', async () => {
      const updatedDeck = { ...mockDeck, deck_name: 'Updated Deck' }
      vi.mocked(api.updateDeck).mockResolvedValue({ ok: true, data: updatedDeck, status: 200 })

      const result = await useDeckStore.getState().updateDeck(1, {
        ...baseCreateRequest,
        deck_name: 'Updated Deck',
        cards: mockDeckCards,
      })

      expect(result).toEqual({ ...mockDeckExpanded, deck_name: 'Updated Deck' })
      expect(useDeckStore.getState().decks[0]!.deck_name).toBe('Updated Deck')
    })

    it('should return null on failure', async () => {
      vi.mocked(api.updateDeck).mockResolvedValue({ ok: false, error: 'Update failed', status: 500 })

      const result = await useDeckStore.getState().updateDeck(1, {
        ...baseCreateRequest,
        deck_name: 'Updated Deck',
        cards: [],
      })

      expect(result).toBeNull()
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })
  })

  describe('deleteDeck', () => {
    beforeEach(() => {
      useDeckStore.setState({ decks: [mockDeckExpanded] })
    })

    it('should remove the deck from decks on success', async () => {
      vi.mocked(api.deleteDeck).mockResolvedValue({ ok: true, data: undefined, status: 200 })

      const result = await useDeckStore.getState().deleteDeck(1)

      expect(result).toBe(true)
      expect(useDeckStore.getState().decks).toEqual([])
    })

    it('should return false and not modify decks on failure', async () => {
      vi.mocked(api.deleteDeck).mockResolvedValue({ ok: false, error: 'Delete failed', status: 500 })

      const result = await useDeckStore.getState().deleteDeck(1)

      expect(result).toBe(false)
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })
  })

  describe('expandCardIds', () => {
    it('should expand deck_cards into card_ids array', async () => {
      vi.mocked(api.getDecks).mockResolvedValue({
        ok: true,
        status: 200,
        data: [{
          ...mockDeck,
          deck_cards: [
            { player_id: 'player-1', deck_id: 1, card_id: 'SH-0001', art_no: 0, count: 3 },
            { player_id: 'player-1', deck_id: 1, card_id: 'SH-0002', art_no: 0, count: 2 },
          ],
        }],
      })

      await useDeckStore.getState().fetchDecks()
      const deck = useDeckStore.getState().decks[0]!
      expect(deck.card_ids).toEqual(['SH-0001', 'SH-0001', 'SH-0001', 'SH-0002', 'SH-0002'])
    })

    it('should not overwrite existing card_ids', async () => {
      const deckWithCardIds = {
        ...mockDeck,
        card_ids: ['NT-0001', 'NT-0002', 'NT-0003'],
      }
      vi.mocked(api.getDecks).mockResolvedValue({ ok: true, data: [deckWithCardIds], status: 200 })

      await useDeckStore.getState().fetchDecks()
      const deck = useDeckStore.getState().decks[0]!
      expect(deck.card_ids).toEqual(['NT-0001', 'NT-0002', 'NT-0003'])
    })
  })
})
