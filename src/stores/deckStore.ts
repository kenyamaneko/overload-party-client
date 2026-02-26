import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Deck, DeckCreateRequest, DeckUpdateRequest } from '@/types/card'
import { api } from '@/lib/api'

export interface DeckState {
  decks: Deck[]
  isLoading: boolean

  fetchDecks: () => Promise<void>
  createDeck: (req: DeckCreateRequest) => Promise<Deck | null>
  updateDeck: (id: number, req: DeckUpdateRequest) => Promise<Deck | null>
  deleteDeck: (id: number) => Promise<boolean>
}

export const useDeckStore = create<DeckState>()(
  devtools(
    (set, get) => ({
      decks: [],
      isLoading: false,

      fetchDecks: async () => {
        set({ isLoading: true }, undefined, 'deck/fetchDecks:start')
        const res = await api.getDecks()
        if (res.ok && res.data) {
          set({ decks: res.data, isLoading: false }, undefined, 'deck/fetchDecks:ok')
        } else {
          console.error('[DeckStore] fetchDecks failed:', res.error)
          set({ isLoading: false }, undefined, 'deck/fetchDecks:error')
        }
      },

      createDeck: async (req) => {
        const res = await api.createDeck(req)
        if (res.ok && res.data) {
          set(
            { decks: [...get().decks, res.data] },
            undefined,
            'deck/createDeck:ok',
          )
          return res.data
        }
        console.error('[DeckStore] createDeck failed:', res.error)
        return null
      },

      updateDeck: async (id, req) => {
        const res = await api.updateDeck(id, req)
        if (res.ok && res.data) {
          set(
            { decks: get().decks.map((d) => (d.deck_id === id ? res.data! : d)) },
            undefined,
            'deck/updateDeck:ok',
          )
          return res.data
        }
        console.error('[DeckStore] updateDeck failed:', res.error)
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
        return false
      },
    }),
    { name: 'DeckStore' },
  ),
)
