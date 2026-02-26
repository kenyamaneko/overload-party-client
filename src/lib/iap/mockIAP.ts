/** Mock IAP implementation for development */
export interface IAPProduct {
  id: string
  title: string
  price: string
}

export async function getProducts(): Promise<IAPProduct[]> {
  return [
    { id: 'monthly_pass', title: 'Monthly Pass', price: '¥480' },
    { id: 'gem_pack_small', title: 'Gem Pack (Small)', price: '¥120' },
    { id: 'gem_pack_large', title: 'Gem Pack (Large)', price: '¥980' },
  ]
}

export async function purchase(productId: string): Promise<{ success: boolean; receipt?: string }> {
  console.log(`[Mock IAP] Purchase: ${productId}`)
  return { success: true, receipt: `mock-receipt-${Date.now()}` }
}

export async function restorePurchases(): Promise<string[]> {
  return []
}
