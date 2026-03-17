import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useDeckStore } from '@/stores/deckStore'
import { api } from '@/lib/api'

vi.mock('@/lib/api', () => ({
  api: {
    getDecks: vi.fn(),
    createDeck: vi.fn(),
    updateDeck: vi.fn(),
    deleteDeck: vi.fn(),
  },
}))

const mockDeck = {
  player_id: 'player-1',
  deck_id: 1,
  deck_name: 'Test Deck',
  is_valid: true,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  card_entries: [
    { card_no: 1, illustration_variant: 0, count: 3 },
    { card_no: 2, illustration_variant: 0, count: 2 },
    { card_no: 3, illustration_variant: 0, count: 3 },
  ],
}

const mockDeckExpanded = {
  ...mockDeck,
  card_nos: [1, 1, 1, 2, 2, 3, 3, 3],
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
    it('should update decks with card_nos expanded from card_entries on success', async () => {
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
        deck_name: 'Test Deck',
        cards: mockDeck.card_entries,
      })

      expect(result).toEqual(mockDeckExpanded)
      expect(useDeckStore.getState().decks).toEqual([mockDeckExpanded])
    })

    it('should return null and not modify decks on failure', async () => {
      vi.mocked(api.createDeck).mockResolvedValue({ ok: false, error: 'Create failed', status: 400 })

      const result = await useDeckStore.getState().createDeck({
        deck_name: 'Test Deck',
        cards: [],
      })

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
        deck_name: 'Updated Deck',
        cards: mockDeck.card_entries,
      })

      expect(result).toEqual({ ...mockDeckExpanded, deck_name: 'Updated Deck' })
      expect(useDeckStore.getState().decks[0]!.deck_name).toBe('Updated Deck')
    })

    it('should return null on failure', async () => {
      vi.mocked(api.updateDeck).mockResolvedValue({ ok: false, error: 'Update failed', status: 500 })

      const result = await useDeckStore.getState().updateDeck(1, {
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

  describe('expandCardNos', () => {
    it('should expand card_entries into card_nos array', async () => {
      vi.mocked(api.getDecks).mockResolvedValue({
        ok: true,
        status: 200,
        data: [{
          ...mockDeck,
          card_entries: [
            { card_no: 1, illustration_variant: 0, count: 3 },
            { card_no: 2, illustration_variant: 0, count: 2 },
          ],
        }],
      })

      await useDeckStore.getState().fetchDecks()
      const deck = useDeckStore.getState().decks[0]!
      expect(deck.card_nos).toEqual([1, 1, 1, 2, 2])
    })

    it('should not overwrite existing card_nos', async () => {
      const deckWithCardNos = {
        ...mockDeck,
        card_nos: [10, 20, 30],
      }
      vi.mocked(api.getDecks).mockResolvedValue({ ok: true, data: [deckWithCardNos], status: 200 })

      await useDeckStore.getState().fetchDecks()
      const deck = useDeckStore.getState().decks[0]!
      expect(deck.card_nos).toEqual([10, 20, 30])
    })
  })
})
