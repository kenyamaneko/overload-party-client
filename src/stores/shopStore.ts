import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { ProductResponse, ShopCategory } from '@/types/shop'
import { getProductCategory } from '@/types/shop'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'

export interface ShopState {
  items: ProductResponse[]
  selectedCategory: ShopCategory | 'all'
  isLoading: boolean

  fetchItems: () => Promise<void>
  setCategory: (cat: ShopCategory | 'all') => void
  purchase: (productId: string) => Promise<boolean>
  getFilteredItems: () => ProductResponse[]
}

/** useShopStore はショップ商品一覧とカテゴリフィルターを管理するストアです */
export const useShopStore = create<ShopState>()(
  devtools(
    (set, get) => ({
      items: [],
      selectedCategory: 'all',
      isLoading: false,

      fetchItems: async () => {
        set({ isLoading: true }, undefined, 'shop/fetchItems:start')
        const res = await api.getShopProducts()
        if (res.ok && res.data) {
          set({ items: res.data.products, isLoading: false }, undefined, 'shop/fetchItems:ok')
        } else {
          console.error('[ShopStore] fetchItems failed:', res.error)
          showErrorDialog('common:loadFailed', 'common:loadFailedDetail')
          set({ isLoading: false }, undefined, 'shop/fetchItems:error')
        }
      },

      setCategory: (cat) =>
        set({ selectedCategory: cat }, undefined, 'shop/setCategory'),

      purchase: async (productId) => {
        // TODO(https://github.com/kenyamaneko/overload-party-client/issues/98):
        // レシート検証つきの購入処理に差し替える。
        if (import.meta.env.DEV) console.log(`[Shop] Purchase: ${productId}`)
        return true
      },

      getFilteredItems: () => {
        const { items, selectedCategory } = get()
        if (selectedCategory === 'all') return items
        return items.filter((item) => getProductCategory(item) === selectedCategory)
      },
    }),
    { name: 'ShopStore' },
  ),
)
