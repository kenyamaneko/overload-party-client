import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { ShopItem, ShopCategory } from '@/types/shop'

const mockShopItems: ShopItem[] = [
  { id: 'pack-1', name: 'Standard Pack', description: 'Contains 5 random cards', category: 'card_pack', price: 100, currency: 'coin' },
  { id: 'pack-2', name: 'Premium Pack', description: 'Contains 5 cards (1 guaranteed rare)', category: 'card_pack', price: 300, currency: 'gem' },
  { id: 'pack-3', name: 'Faction Pack', description: 'Contains 5 cards from a chosen faction', category: 'card_pack', price: 200, currency: 'coin' },
  { id: 'stamp-1', name: 'Stamp Set: Basic', description: '6 basic communication stamps', category: 'stamp', price: 50, currency: 'coin' },
  { id: 'stamp-2', name: 'Stamp Set: Emoji', description: '12 emoji stamps', category: 'stamp', price: 100, currency: 'gem' },
  { id: 'premium-1', name: 'Monthly Pass', description: 'Daily rewards for 30 days', category: 'premium', price: 480, currency: 'real' },
]

export interface ShopState {
  items: ShopItem[]
  selectedCategory: ShopCategory | 'all'
  isLoading: boolean

  fetchItems: () => Promise<void>
  setCategory: (cat: ShopCategory | 'all') => void
  purchase: (itemId: string) => Promise<boolean>
}

export const useShopStore = create<ShopState>()(
  devtools(
    (set) => ({
      items: [],
      selectedCategory: 'all',
      isLoading: false,

      fetchItems: async () => {
        set({ isLoading: true }, undefined, 'shop/fetchItems:start')
        // TODO: REST API 実装後にモックを実APIに差し替える
        set({ items: mockShopItems, isLoading: false }, undefined, 'shop/fetchItems:mock')
      },

      setCategory: (cat) =>
        set({ selectedCategory: cat }, undefined, 'shop/setCategory'),

      purchase: async (itemId) => {
        // TODO: REST API 実装後に実際の購入処理に差し替える
        if (import.meta.env.DEV) console.log(`[Shop] Purchase: ${itemId}`)
        return true
      },
    }),
    { name: 'ShopStore' },
  ),
)
