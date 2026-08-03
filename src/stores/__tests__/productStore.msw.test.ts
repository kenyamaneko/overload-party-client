import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useProductStore } from '@/stores/productStore'

const PRODUCTS_PATH = '*/api/v1/cards/products'

describe('商品定義取得の 0 件応答', () => {
  beforeEach(() => {
    useProductStore.setState({ products: [], isLoading: false })
  })

  it('商品定義の取得が 0 件で成功すると、一覧は空になる', async () => {
    server.use(http.get(PRODUCTS_PATH, () => HttpResponse.json([])))

    await useProductStore.getState().fetchProducts()

    expect(useProductStore.getState().products).toEqual([])
  })
})
