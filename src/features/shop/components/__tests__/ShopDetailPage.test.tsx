import '@/i18n'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ShopDetailPage } from '../ShopDetailPage'
import { useShopStore } from '@/stores/shopStore'
import type { ProductResponse } from '@/types/shop'

vi.mock('framer-motion', async () => {
  const { createFramerMotionMock } = await import('@/test/mocks/framerMotion')
  return createFramerMotionMock()
})

const PRODUCT_ID = 'TST-PROD-0001'

const product: ProductResponse = {
  product_id: PRODUCT_ID,
  name: 'テスト商品',
  type: 'faction_set',
  price: 100,
  content: {},
  is_active: true,
  is_owned: false,
}

function renderShopDetailPage() {
  return render(
    <MemoryRouter initialEntries={[`/shop/${PRODUCT_ID}`]}>
      <Routes>
        <Route path="/shop/:productId" element={<ShopDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

async function openPurchaseModal(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: '購入する' }))
}

async function confirmPurchase(user: ReturnType<typeof userEvent.setup>) {
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '購入する' }))
}

describe('ショップ商品詳細の購入', () => {
  beforeEach(() => {
    useShopStore.setState({ items: [product], selectedCategory: 'all', isLoading: false })
  })

  it('購入を確定すると、購入機能が準備中であることが確認モーダルに表示される', async () => {
    const user = userEvent.setup()
    renderShopDetailPage()

    await openPurchaseModal(user)
    await confirmPurchase(user)

    expect(screen.getByText('準備中')).toBeInTheDocument()
    expect(screen.getByText('購入機能は現在準備中です。もうしばらくお待ちください。')).toBeInTheDocument()
  })

  it('購入を確定しても、購入が成立したものとして確認モーダルが閉じることはない', async () => {
    const user = userEvent.setup()
    renderShopDetailPage()

    await openPurchaseModal(user)
    await confirmPurchase(user)

    expect(within(screen.getByRole('dialog')).getByText('テスト商品')).toBeInTheDocument()
    expect(within(screen.getByRole('dialog')).getByRole('button', { name: 'OK' })).toBeInTheDocument()
  })

  it('準備中の表示を閉じて購入をやり直すと、準備中の表示は残っていない', async () => {
    const user = userEvent.setup()
    renderShopDetailPage()

    await openPurchaseModal(user)
    await confirmPurchase(user)
    await user.click(screen.getByRole('button', { name: 'OK' }))
    await openPurchaseModal(user)

    expect(within(screen.getByRole('dialog')).queryByText('準備中')).toBeNull()
    expect(within(screen.getByRole('dialog')).getByRole('button', { name: '購入する' })).toBeInTheDocument()
  })
})
