/** 開発用モック IAP 実装 */
export interface IAPProduct {
  id: string
  title: string
  price: string
}

/** getProducts は利用可能な IAP 商品一覧を取得します */
export async function getProducts(): Promise<IAPProduct[]> {
  return [
    { id: 'monthly_pass', title: 'Monthly Pass', price: '¥480' },
    { id: 'gem_pack_small', title: 'Gem Pack (Small)', price: '¥120' },
    { id: 'gem_pack_large', title: 'Gem Pack (Large)', price: '¥980' },
  ]
}

/** purchase は指定商品の購入処理を行います */
export async function purchase(productId: string): Promise<{ success: boolean; receipt?: string }> {
  console.log(`[Mock IAP] Purchase: ${productId}`)
  return { success: true, receipt: `mock-receipt-${Date.now()}` }
}

/** restorePurchases は過去の購入情報を復元します */
export async function restorePurchases(): Promise<string[]> {
  return []
}
