import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Product } from '@kenyamaneko/overload-party-api-card'
import { useProductStore } from '@/stores/productStore'
import { api } from '@/lib/api'

vi.mock('@/lib/api', () => ({
  api: {
    getProducts: vi.fn(),
  },
}))

const productA: Product = {
  product_id: 'PD-TEST-A', faction: 'SHE', product_name: 'Product A', is_active: true,
  initiatives: [],
}

const productB: Product = {
  product_id: 'PD-TEST-B', faction: 'Tenki', product_name: 'Product B', is_active: true,
  initiatives: [],
}

describe('productStore', () => {
  beforeEach(() => {
    useProductStore.setState({ products: [], isLoading: false })
    vi.clearAllMocks()
  })

  it('初期状態は products 空 / isLoading false', () => {
    const state = useProductStore.getState()
    expect(state.products).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('fetchProducts', () => {
    it('成功時は取得中 isLoading true を経て products を格納する', async () => {
      vi.mocked(api.getProducts).mockResolvedValue({ ok: true, data: [productA, productB], status: 200 })

      const promise = useProductStore.getState().fetchProducts()
      expect(useProductStore.getState().isLoading).toBe(true)

      await promise
      expect(useProductStore.getState().isLoading).toBe(false)
      expect(useProductStore.getState().products).toEqual([productA, productB])
    })

    it('失敗時は isLoading false で products を空のまま保つ', async () => {
      vi.mocked(api.getProducts).mockResolvedValue({ ok: false, error: 'Network error', status: 0 })

      await useProductStore.getState().fetchProducts()
      expect(useProductStore.getState().isLoading).toBe(false)
      expect(useProductStore.getState().products).toEqual([])
    })
  })
})
