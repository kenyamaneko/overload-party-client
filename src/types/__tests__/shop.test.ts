import { describe, it, expect } from 'vitest'
import { getProductCategory, type ProductResponse } from '../shop'

const baseProduct: ProductResponse = {
  product_id: 'TST-PROD-0001',
  name: 'テスト商品',
  type: 'faction_set',
  price: 100,
  content: {},
  is_active: true,
  is_owned: false,
}

describe('商品タイプ・コンテンツからの表示カテゴリ判定', () => {
  it('faction_set の商品は、pack に分類される', () => {
    expect(getProductCategory({ ...baseProduct, type: 'faction_set' })).toBe('pack')
  })

  it('card_pack の商品は、pack に分類される', () => {
    expect(getProductCategory({ ...baseProduct, type: 'card_pack' })).toBe('pack')
  })

  it('subscription の商品は、premium に分類される', () => {
    expect(getProductCategory({ ...baseProduct, type: 'subscription' })).toBe('premium')
  })

  it('cosmetic で中身がスタンプの商品は、stamp に分類される', () => {
    expect(
      getProductCategory({ ...baseProduct, type: 'cosmetic', content: { item_type: 'stamp' } }),
    ).toBe('stamp')
  })

  it('cosmetic で中身がスタンプ以外の商品は、cosmetic に分類される', () => {
    expect(
      getProductCategory({ ...baseProduct, type: 'cosmetic', content: { item_type: 'icon' } }),
    ).toBe('cosmetic')
  })
})
