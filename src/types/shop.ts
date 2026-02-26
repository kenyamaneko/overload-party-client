export type ShopCategory = 'card_pack' | 'cosmetic' | 'stamp' | 'premium'

export interface ShopItem {
  id: string
  name: string
  description: string
  category: ShopCategory
  price: number
  currency: 'coin' | 'gem' | 'real'
  imageUrl?: string
}

export interface PurchaseRequest {
  itemId: string
  quantity: number
}

export interface PurchaseResponse {
  success: boolean
  message?: string
  remainingBalance?: number
}
