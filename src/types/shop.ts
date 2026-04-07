export type { ProductType } from '@kenyamaneko/overload-party-gamedata/constants'
export type { ProductResponse, PurchaseRequest, PurchaseResponse } from '@kenyamaneko/overload-party-api/models'

import type { ProductResponse } from '@kenyamaneko/overload-party-api/models'

/** Display-side filter categories (derived from product type + content) */
export type ShopCategory = 'pack' | 'cosmetic' | 'stamp' | 'premium'

/** Derive display category from product type + content */
export function getProductCategory(product: ProductResponse): ShopCategory {
  switch (product.type) {
    case 'faction_set':
      return 'pack'
    case 'subscription':
      return 'premium'
    case 'cosmetic': {
      const itemType = (product.content as { item_type?: string }).item_type
      if (itemType === 'stamp') return 'stamp'
      return 'cosmetic'
    }
    default:
      return 'cosmetic'
  }
}
