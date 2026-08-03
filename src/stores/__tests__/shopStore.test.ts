import { describe, it, expect, beforeEach } from 'vitest'
import { useShopStore } from '@/stores/shopStore'
import type { ProductResponse } from '@/types/shop'

function makeProduct(id: string, overrides: Partial<ProductResponse> = {}): ProductResponse {
  return {
    product_id: id,
    name: `テスト商品-${id}`,
    type: 'faction_set',
    price: 100,
    content: {},
    is_active: true,
    is_owned: false,
    ...overrides,
  }
}

const mixedItems: ProductResponse[] = [
  makeProduct('TST-PROD-0001', { type: 'faction_set' }),
  makeProduct('TST-PROD-0002', { type: 'faction_set' }),
  makeProduct('TST-PROD-0003', { type: 'cosmetic', content: { item_type: 'icon' } }),
]

describe('ショップ商品のカテゴリ絞り込み', () => {
  beforeEach(() => {
    useShopStore.setState({ items: mixedItems, selectedCategory: 'all' })
  })

  it('絞り込みが all のとき、全商品が返る', () => {
    useShopStore.setState({ selectedCategory: 'all' })
    expect(useShopStore.getState().getFilteredItems()).toEqual(mixedItems)
  })

  it('絞り込みが pack のとき、pack の商品だけが返る', () => {
    useShopStore.setState({ selectedCategory: 'pack' })
    expect(useShopStore.getState().getFilteredItems()).toEqual([mixedItems[0], mixedItems[1]])
  })

  it('絞り込みに一致する商品が無いとき、空になる', () => {
    useShopStore.setState({ selectedCategory: 'premium' })
    expect(useShopStore.getState().getFilteredItems()).toEqual([])
  })
})
