/** client 固有派生型を置く。
 *
 * 各サービスの公開型は `@kenyamaneko/overload-party-api-shop` を消費側で
 * 直接 import する (中間 re-export は置かない)。 */

import type { ProductType } from '@kenyamaneko/overload-party-api-shop'
import { assertNever } from '@/lib/assertNever'

/** ProductResponse はショップの購入可能商品の API レスポンス型です */
export interface ProductResponse {
  product_id: string
  name: string
  type: ProductType
  price: number
  content: Record<string, unknown>
  description?: string
  image_url?: string
  is_active: boolean
  is_owned: boolean
}

/** PurchaseRequest は POST /shop/purchase のリクエストボディです */
export interface PurchaseRequest {
  product_id: string
  platform: string
  purchase_token: string
}

/** PurchaseResponse は POST /shop/purchase の API レスポンス型です */
export interface PurchaseResponse {
  message: string
  product_id: string
}

/** SubscribeResponse は POST /shop/subscribe の API レスポンス型です */
export interface SubscribeResponse {
  message: string
  expires_at: string
}

/** 表示側フィルターカテゴリ（商品タイプ + コンテンツから派生） */
export type ShopCategory = 'pack' | 'cosmetic' | 'stamp' | 'premium'

/** 商品タイプ + コンテンツから表示カテゴリを判定 */
export function getProductCategory(product: ProductResponse): ShopCategory {
  switch (product.type) {
    case 'faction_set':
    case 'card_pack':
      return 'pack'
    case 'subscription':
      return 'premium'
    case 'cosmetic': {
      const itemType = (product.content as { item_type?: string }).item_type
      if (itemType === 'stamp') return 'stamp'
      return 'cosmetic'
    }
    default:
      return assertNever(product.type, 'product type')
  }
}
