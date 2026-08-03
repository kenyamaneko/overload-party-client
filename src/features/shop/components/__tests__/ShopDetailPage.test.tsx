import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import type { PurchaseRequest } from '@kenyamaneko/overload-party-api-shop'
import { server } from '@/test/mocks/server'
import { ErrorDialog } from '@/components/ErrorDialog'
import { useShopStore } from '@/stores/shopStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import type { ProductResponse } from '@/types/shop'
import { ShopDetailPage } from '../ShopDetailPage'

// 翻訳の文言変更でテストが壊れないよう、react-i18next はキーをそのまま返す
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('framer-motion', async () => {
  const { createFramerMotionMock } = await import('@/test/mocks/framerMotion')
  return createFramerMotionMock()
})

const runtimePlatform = vi.hoisted(() => ({ value: 'ios' }))
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => runtimePlatform.value },
}))

const storePurchase = vi.hoisted(() => ({
  value: { success: true, receipt: 'TST-RECEIPT-0001' } as { success: boolean; receipt?: string },
}))
const storePurchaseAvailability = vi.hoisted(() => ({ value: true }))
vi.mock('@/lib/iap', () => ({
  iap: { purchase: () => Promise.resolve(storePurchase.value) },
  isStorePurchaseAvailable: () => storePurchaseAvailability.value,
}))

const PRODUCTS_PATH = '*/api/v1/shop/products'
const PURCHASE_PATH = '*/api/v1/shop/purchase'
const SUBSCRIBE_PATH = '*/api/v1/shop/subscribe'

const PRODUCT_ID = 'TST-PROD-0001'

function makeProduct(overrides: Partial<ProductResponse> = {}): ProductResponse {
  return {
    product_id: PRODUCT_ID,
    name: 'テスト商品',
    type: 'faction_set',
    price: 100,
    content: {},
    is_active: true,
    is_owned: false,
    ...overrides,
  }
}

function startShopBackend(product: ProductResponse) {
  const purchaseRequests: PurchaseRequest[] = []
  const subscribeRequests: PurchaseRequest[] = []
  let storedProduct = product

  server.use(
    http.get(PRODUCTS_PATH, () => HttpResponse.json({ products: [storedProduct] })),
    http.post(PURCHASE_PATH, async ({ request }) => {
      purchaseRequests.push((await request.json()) as PurchaseRequest)
      storedProduct = { ...storedProduct, is_owned: true }
      return HttpResponse.json({ message: 'purchase accepted', product_id: storedProduct.product_id })
    }),
    http.post(SUBSCRIBE_PATH, async ({ request }) => {
      subscribeRequests.push((await request.json()) as PurchaseRequest)
      storedProduct = { ...storedProduct, is_owned: true }
      return HttpResponse.json({ message: 'subscription accepted', expires_at: '2026-12-31T00:00:00Z' })
    }),
  )

  return { purchaseRequests, subscribeRequests }
}

function renderShopDetailPage() {
  return render(
    <MemoryRouter initialEntries={[`/shop/${PRODUCT_ID}`]}>
      <Routes>
        <Route path="/shop" element={<div>ショップ一覧</div>} />
        <Route path="/shop/:productId" element={<ShopDetailPage />} />
      </Routes>
      <ErrorDialog />
    </MemoryRouter>,
  )
}

async function confirmPurchase() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'purchase.buy' }))
  await screen.findByText('purchase.title')
  const buyButtons = screen.getAllByRole('button', { name: 'purchase.buy' })
  await user.click(buyButtons[buyButtons.length - 1]!)
}

async function dismissDialog() {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'ok' }))
}

describe('ショップ商品の購入', () => {
  beforeEach(() => {
    runtimePlatform.value = 'ios'
    storePurchase.value = { success: true, receipt: 'TST-RECEIPT-0001' }
    storePurchaseAvailability.value = true
    useShopStore.setState({ items: [], selectedCategory: 'all', isLoading: false })
    useErrorDialogStore.getState().clearError()
  })

  it('1 回限りの商品を購入すると、レシートを添えた購入要求が送られ、購入完了が表示され、購入済みの表示に変わる', async () => {
    const backend = startShopBackend(makeProduct())
    renderShopDetailPage()

    await confirmPurchase()

    expect(await screen.findByText('purchase.completed')).toBeInTheDocument()
    expect(backend.purchaseRequests).toEqual([
      { product_id: PRODUCT_ID, platform: 'ios', purchase_token: 'TST-RECEIPT-0001' },
    ])
    expect(screen.getByText('owned')).toBeInTheDocument()
  })

  it('サブスクリプション商品を購入すると、レシートを添えたサブスクリプション登録の要求が送られ、購入完了が表示される', async () => {
    const backend = startShopBackend(makeProduct({ type: 'subscription' }))
    renderShopDetailPage()

    await confirmPurchase()

    expect(await screen.findByText('purchase.completed')).toBeInTheDocument()
    expect(backend.subscribeRequests).toEqual([
      { product_id: PRODUCT_ID, platform: 'ios', purchase_token: 'TST-RECEIPT-0001' },
    ])
    expect(backend.purchaseRequests).toEqual([])
  })

  it('サーバーがレシートを検証できないとき、購入の確認に失敗したことが表示され、購入をやり直せる', async () => {
    startShopBackend(makeProduct())
    server.use(http.post(PURCHASE_PATH, () => new HttpResponse(null, { status: 402 })))
    renderShopDetailPage()

    await confirmPurchase()

    expect(await screen.findByText('shop:verificationFailed')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'purchase.buy' })).toBeInTheDocument()
  })

  it('ストアでの購入が完了しなかったとき、購入できなかったことが表示され、サーバーへ購入要求が送られない', async () => {
    const backend = startShopBackend(makeProduct())
    storePurchase.value = { success: false }
    renderShopDetailPage()

    await confirmPurchase()

    expect(await screen.findByText('shop:purchaseCancelledOrFailed')).toBeInTheDocument()
    expect(backend.purchaseRequests).toEqual([])
  })

  it('レシートの検証に失敗した後でもう一度購入すると、購入が完了し失敗の表示は残らない', async () => {
    startShopBackend(makeProduct())
    server.use(http.post(PURCHASE_PATH, () => new HttpResponse(null, { status: 402 })))
    renderShopDetailPage()

    await confirmPurchase()
    await screen.findByText('shop:verificationFailed')
    await dismissDialog()

    server.resetHandlers()
    const retriedBackend = startShopBackend(makeProduct())
    await confirmPurchase()

    expect(await screen.findByText('purchase.completed')).toBeInTheDocument()
    expect(retriedBackend.purchaseRequests).toEqual([
      { product_id: PRODUCT_ID, platform: 'ios', purchase_token: 'TST-RECEIPT-0001' },
    ])
    expect(screen.queryByText('shop:verificationFailed')).not.toBeInTheDocument()
  })

  it('課金できない環境では、購入ボタンが表示されず購入できないことが示される', async () => {
    runtimePlatform.value = 'web'
    startShopBackend(makeProduct())
    renderShopDetailPage()

    expect(await screen.findByText('purchaseUnavailable')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'purchase.buy' })).not.toBeInTheDocument()
  })

  it('アプリ内課金が未提供のとき、スマートフォンアプリでも購入ボタンが表示されず購入できないことが示される', async () => {
    storePurchaseAvailability.value = false
    startShopBackend(makeProduct())
    renderShopDetailPage()

    expect(await screen.findByText('purchaseUnavailable')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'purchase.buy' })).not.toBeInTheDocument()
  })
})
