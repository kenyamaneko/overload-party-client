import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import type { Product } from '@kenyamaneko/overload-party-api-card'
import { server } from '@/test/mocks/server'
import { useProductStore } from '@/stores/productStore'

const PRODUCTS_PATH = '*/api/v1/cards/products'

const productA: Product = {
  product_id: 'PD-TEST-A', faction: 'SHE', product_name: 'Product A', is_active: true,
  initiatives: [],
}

const productB: Product = {
  product_id: 'PD-TEST-B', faction: 'Tenki', product_name: 'Product B', is_active: true,
  initiatives: [],
}

describe('商品ストア', () => {
  beforeEach(() => {
    useProductStore.setState({ products: [], isLoading: false })
  })

  it('初期状態は商品一覧が空で、読み込み中でない', () => {
    const state = useProductStore.getState()
    expect(state.products).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('商品一覧の取得', () => {
    it('取得に成功すると、読み込み中を経て商品一覧に反映される', async () => {
      server.use(http.get(PRODUCTS_PATH, () => HttpResponse.json([productA, productB])))

      const promise = useProductStore.getState().fetchProducts()
      expect(useProductStore.getState().isLoading).toBe(true)

      await promise
      expect(useProductStore.getState().isLoading).toBe(false)
      expect(useProductStore.getState().products).toEqual([productA, productB])
    })

    it('取得に失敗すると、読み込みが終わり商品一覧は空のまま', async () => {
      server.use(http.get(PRODUCTS_PATH, () => new HttpResponse(null, { status: 500 })))

      await useProductStore.getState().fetchProducts()
      expect(useProductStore.getState().isLoading).toBe(false)
      expect(useProductStore.getState().products).toEqual([])
    })
  })
})
