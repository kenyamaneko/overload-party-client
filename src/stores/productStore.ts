import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Product } from '@kenyamaneko/overload-party-api-card'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'

export interface ProductState {
  products: Product[]
  isLoading: boolean

  fetchProducts: () => Promise<void>
}

/** useProductStore はプロダクト定義 (陣営ごとのデッキメタと施策) を管理するストアです */
export const useProductStore = create<ProductState>()(
  devtools(
    (set) => ({
      products: [],
      isLoading: false,

      fetchProducts: async () => {
        set({ isLoading: true }, undefined, 'product/fetchProducts:start')
        const res = await api.getProducts()
        if (res.ok) {
          set({ products: res.data ?? [], isLoading: false }, undefined, 'product/fetchProducts:ok')
        } else {
          console.error('[ProductStore] fetchProducts failed:', res.error)
          showErrorDialog('common:error', 'card:productFetchFailed')
          set({ isLoading: false }, undefined, 'product/fetchProducts:error')
        }
      },
    }),
    { name: 'ProductStore' },
  ),
)
