/** Server-side product types */
export type ProductType = 'faction_set' | 'cosmetic' | 'subscription'

/** Display-side filter categories (derived from product type + content) */
export type ShopCategory = 'pack' | 'cosmetic' | 'stamp' | 'premium'

export interface ShopProduct {
  product_id: string
  name: string
  type: ProductType
  price: number
  content: Record<string, unknown>
  is_active: boolean
  is_owned: boolean
  description?: string
  image_url?: string
}

/** Derive display category from product type + content */
export function getProductCategory(product: ShopProduct): ShopCategory {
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

export interface PurchaseRequest {
  product_id: string
  platform: string
  purchase_token: string
}

export interface PurchaseResponse {
  message: string
  product_id: string
}
