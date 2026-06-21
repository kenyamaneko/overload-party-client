import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { CardDefinition } from '@kenyamaneko/overload-party-api-card'
import type { PlayerCardWithDef } from '@/types/card'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'

export interface CardState {
  allCards: CardDefinition[]
  ownedCards: PlayerCardWithDef[]
  isLoading: boolean

  fetchAllCards: () => Promise<void>
  fetchOwnedCards: () => Promise<void>
  isOwned: (cardId: string) => boolean
  getOwnedCount: (cardId: string) => number
  getOwnedCard: (cardId: string) => PlayerCardWithDef | undefined
}

/** useCardStore はカード定義と所持カードを管理するストアです */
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
          showErrorDialog('common:error', 'card:fetchFailed')
          set({ isLoading: false }, undefined, 'card/fetchAllCards:error')
        }
      },

      fetchOwnedCards: async () => {
        const res = await api.getOwnedCards()
        if (res.ok) {
          set({ ownedCards: res.data ?? [] }, undefined, 'card/fetchOwnedCards:ok')
        } else {
          console.error('[CardStore] fetchOwnedCards failed:', res.error)
          showErrorDialog('common:error', 'card:fetchFailed')
        }
      },

      isOwned: (cardId) => {
        return get().ownedCards.some((c) => c.card_id === cardId && c.count > 0)
      },

      getOwnedCount: (cardId) => {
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
