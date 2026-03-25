import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Deck, DeckCreateRequest, DeckUpdateRequest } from '@/types/card'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'
import i18n from '@/i18n'

/** Expand card_entries into card_ids if not already present */
function expandCardIds(deck: Deck): Deck {
  if (deck.card_ids) return deck
  if (!deck.card_entries) return deck
  return {
    ...deck,
    card_ids: deck.card_entries.flatMap((e) => Array(e.count).fill(e.card_id) as string[]),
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

export const useDeckStore = create<DeckState>()(
  devtools(
    (set, get) => ({
      decks: [],
      isLoading: false,

      fetchDecks: async () => {
        set({ isLoading: true }, undefined, 'deck/fetchDecks:start')
        const res = await api.getDecks()
        if (res.ok) {
          set({ decks: (res.data ?? []).map(expandCardIds), isLoading: false }, undefined, 'deck/fetchDecks:ok')
        } else {
          console.error('[DeckStore] fetchDecks failed:', res.error)
          showErrorDialog(i18n.t('common:error'), i18n.t('card:deckFetchFailed'))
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
        showErrorDialog(i18n.t('common:error'), i18n.t('card:deckSaveFailed'))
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
        showErrorDialog(i18n.t('common:error'), i18n.t('card:deckSaveFailed'))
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
        showErrorDialog(i18n.t('common:error'), i18n.t('card:deckDeleteFailed'))
        return false
      },
    }),
    { name: 'DeckStore' },
  ),
)
