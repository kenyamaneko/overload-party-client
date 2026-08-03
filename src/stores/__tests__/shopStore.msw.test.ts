import { describe, it, expect, beforeEach, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import type { PurchaseRequest } from '@kenyamaneko/overload-party-api-shop'
import { server } from '@/test/mocks/server'
import { useShopStore } from '@/stores/shopStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import type { ProductResponse } from '@/types/shop'

// iap がどの実装を選ぶかは import 時の isNativePlatform で決まるため、初期値をネイティブにする
const runtimePlatform = vi.hoisted(() => ({ value: 'ios' }))
vi.mock('@capacitor/core', () => ({
  Capacitor: {
    getPlatform: () => runtimePlatform.value,
    isNativePlatform: () => runtimePlatform.value !== 'web',
  },
}))

const PRODUCTS_PATH = '*/api/v1/shop/products'
const PURCHASE_PATH = '*/api/v1/shop/purchase'

const availableProducts: ProductResponse[] = [
  {
    product_id: 'TST-PROD-0001',
    name: 'テスト商品',
    type: 'faction_set',
    price: 100,
    content: {},
    is_active: true,
    is_owned: false,
  },
]

function startPurchaseBackend() {
  const purchaseRequests: PurchaseRequest[] = []

  server.use(
    http.post(PURCHASE_PATH, async ({ request }) => {
      purchaseRequests.push((await request.json()) as PurchaseRequest)
      return HttpResponse.json({ message: 'purchase accepted', product_id: 'TST-PROD-0001' })
    }),
  )

  return purchaseRequests
}

describe('ショップ商品一覧の取得', () => {
  beforeEach(() => {
    useShopStore.setState({ items: [], selectedCategory: 'all', isLoading: false })
    useErrorDialogStore.getState().clearError()
  })

  it('商品一覧の取得が 500 で失敗すると、一覧は空のまま読み込み失敗が通知される', async () => {
    server.use(http.get(PRODUCTS_PATH, () => new HttpResponse(null, { status: 500 })))

    await useShopStore.getState().fetchItems()

    expect(useShopStore.getState().items).toEqual([])
    expect(useShopStore.getState().isLoading).toBe(false)
    expect(useErrorDialogStore.getState().messageKey).toBe('common:loadFailedDetail')
  })

  it('取得に失敗した後で取得し直すと、一覧が埋まり失敗表示は残らない', async () => {
    server.use(http.get(PRODUCTS_PATH, () => new HttpResponse(null, { status: 500 })))
    await useShopStore.getState().fetchItems()
    useErrorDialogStore.getState().clearError()

    server.use(http.get(PRODUCTS_PATH, () => HttpResponse.json({ products: availableProducts })))

    await useShopStore.getState().fetchItems()

    expect(useShopStore.getState().items).toEqual(availableProducts)
    expect(useErrorDialogStore.getState().isOpen).toBe(false)
  })
})

describe('ショップ商品の購入', () => {
  beforeEach(() => {
    runtimePlatform.value = 'ios'
    useShopStore.setState({ items: availableProducts, selectedCategory: 'all', isLoading: false })
    useErrorDialogStore.getState().clearError()
  })

  it('一覧に無い商品を購入しようとすると、商品が見つからないことが通知され購入は成立しない', async () => {
    const isPurchased = await useShopStore.getState().purchase('TST-PROD-9999')

    expect(isPurchased).toBe(false)
    expect(useErrorDialogStore.getState().messageKey).toBe('shop:productNotFound')
  })

  it('課金できない環境で購入しようとすると、購入できないことが通知され購入は成立しない', async () => {
    runtimePlatform.value = 'web'

    const isPurchased = await useShopStore.getState().purchase('TST-PROD-0001')

    expect(isPurchased).toBe(false)
    expect(useErrorDialogStore.getState().messageKey).toBe('shop:purchaseUnavailableDetail')
  })

  it('アプリ内課金が未提供のとき、スマートフォンアプリで購入しようとしても、購入できないことが通知されサーバーへ購入要求が送られない', async () => {
    const purchaseRequests = startPurchaseBackend()

    const isPurchased = await useShopStore.getState().purchase('TST-PROD-0001')

    expect(isPurchased).toBe(false)
    expect(useErrorDialogStore.getState().messageKey).toBe('shop:purchaseUnavailableDetail')
    expect(purchaseRequests).toEqual([])
  })
})
