import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Deck, DeckCreateRequest, DeckUpdateRequest } from '@/types/card'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'

/** deck_cards から card_ids を展開します（未展開の場合のみ） */
function expandCardIds(deck: Deck): Deck {
  if (deck.card_ids) return deck
  if (!deck.deck_cards) return deck
  return {
    ...deck,
    card_ids: deck.deck_cards.flatMap((e) => Array(e.count).fill(e.card_id) as string[]),
  }
}

export interface DeckState {
  decks: Deck[]
  isLoading: boolean

  fetchDecks: () => Promise<void>
  createDeck: (req: DeckCreateRequest) => Promise<Deck | null>
  updateDeck: (id: number, req: DeckUpdateRequest) => Promise<Deck | null>
  deleteDeck: (id: number) => Promise<boolean>
}

/** useDeckStore はデッキ一覧と CRUD 操作を管理するストアです */
export const useDeckStore = create<DeckState>()(
  devtools(
    (set, get) => ({
      decks: [],
      isLoading: false,

      fetchDecks: async () => {
        set({ isLoading: true }, undefined, 'deck/fetchDecks:start')
        const res = await api.getDecks()
        if (res.ok) {
          const decks = (res.data ?? []).map(expandCardIds).sort((a, b) => a.deck_id - b.deck_id)
          set({ decks, isLoading: false }, undefined, 'deck/fetchDecks:ok')
        } else {
          console.error('[DeckStore] fetchDecks failed:', res.error)
          showErrorDialog('common:error', 'card:deckFetchFailed')
          set({ isLoading: false }, undefined, 'deck/fetchDecks:error')
        }
      },

      createDeck: async (req) => {
        const res = await api.createDeck(req)
        if (res.ok && res.data) {
          const deck = expandCardIds(res.data)
          set(
            { decks: [...get().decks, deck] },
            undefined,
            'deck/createDeck:ok',
          )
          return deck
        }
        console.error('[DeckStore] createDeck failed:', res.error)
        showErrorDialog('common:error', 'card:deckSaveFailed')
        return null
      },

      updateDeck: async (id, req) => {
        const res = await api.updateDeck(id, req)
        if (res.ok && res.data) {
          const deck = expandCardIds(res.data)
          set(
            { decks: get().decks.map((d) => (d.deck_id === id ? deck : d)) },
            undefined,
            'deck/updateDeck:ok',
          )
          return deck
        }
        console.error('[DeckStore] updateDeck failed:', res.error)
        showErrorDialog('common:error', 'card:deckSaveFailed')
        return null
      },

      deleteDeck: async (id) => {
        const res = await api.deleteDeck(id)
        if (res.ok) {
          set(
            { decks: get().decks.filter((d) => d.deck_id !== id) },
            undefined,
            'deck/deleteDeck:ok',
          )
          return true
        }
        console.error('[DeckStore] deleteDeck failed:', res.error)
        showErrorDialog('common:error', 'card:deckDeleteFailed')
        return false
      },
    }),
    { name: 'DeckStore' },
  ),
)
