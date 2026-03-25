import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { CardDefinition, OwnedCard } from '@/types/card'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'
import i18n from '@/i18n'


export interface CardState {
  allCards: CardDefinition[]
  ownedCards: OwnedCard[]
  isLoading: boolean

  fetchAllCards: () => Promise<void>
  fetchOwnedCards: () => Promise<void>
  isOwned: (cardId: string) => boolean
  ownedCount: (cardId: string) => number
  getOwnedCard: (cardId: string) => OwnedCard | undefined
}

export const useCardStore = create<CardState>()(
  devtools(
    (set, get) => ({
      allCards: [],
      ownedCards: [],
      isLoading: false,

      fetchAllCards: async () => {
        set({ isLoading: true }, undefined, 'card/fetchAllCards:start')
        const res = await api.getAllCards()
        if (res.ok) {
          set({ allCards: res.data ?? [], isLoading: false }, undefined, 'card/fetchAllCards:ok')
        } else {
          console.error('[CardStore] fetchAllCards failed:', res.error)
          showErrorDialog(i18n.t('common:error'), i18n.t('card:fetchFailed'))
          set({ isLoading: false }, undefined, 'card/fetchAllCards:error')
        }
      },

      fetchOwnedCards: async () => {
        const res = await api.getOwnedCards()
        if (res.ok) {
          set({ ownedCards: res.data ?? [] }, undefined, 'card/fetchOwnedCards:ok')
        } else {
          console.error('[CardStore] fetchOwnedCards failed:', res.error)
          showErrorDialog(i18n.t('common:error'), i18n.t('card:fetchFailed'))
        }
      },

      isOwned: (cardId) => {
        return get().ownedCards.some((c) => c.card_id === cardId && c.count > 0)
      },

      ownedCount: (cardId) => {
        // Sum counts across all illustration variants for this card_id
        return get().ownedCards
          .filter((c) => c.card_id === cardId)
          .reduce((sum, c) => sum + c.count, 0)
      },

      getOwnedCard: (cardId) => {
        return get().ownedCards.find((c) => c.card_id === cardId)
      },
    }),
    { name: 'CardStore' },
  ),
)
