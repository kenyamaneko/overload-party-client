import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { PurchaseRequest } from '@kenyamaneko/overload-party-api-shop'
import type { ProductResponse, ShopCategory } from '@/types/shop'
import { getProductCategory } from '@/types/shop'
import { api } from '@/lib/api'
import { iap } from '@/lib/iap'
import { resolvePurchasePlatform } from '@/lib/iap/purchasePlatform'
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
        const product = get().items.find((item) => item.product_id === productId)
        if (!product) {
          showErrorDialog('shop:purchaseFailed', 'shop:productNotFound')
          return false
        }

        const platform = resolvePurchasePlatform()
        if (platform === null) {
          showErrorDialog('shop:purchaseUnavailable', 'shop:purchaseUnavailableDetail')
          return false
        }

        const storePurchase = await iap.purchase(productId)
        if (!storePurchase.success || !storePurchase.receipt) {
          showErrorDialog('shop:purchaseFailed', 'shop:purchaseCancelledOrFailed')
          return false
        }

        const req: PurchaseRequest = {
          product_id: productId,
          platform,
          purchase_token: storePurchase.receipt,
        }
        const res = product.type === 'subscription'
          ? await api.subscribeProduct(req)
          : await api.purchaseProduct(req)
        if (!res.ok) {
          console.error('[ShopStore] purchase failed:', res.error)
          showErrorDialog('shop:purchaseFailed', 'shop:verificationFailed')
          return false
        }

        await get().fetchItems()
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
