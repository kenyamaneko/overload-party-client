/**
 * Capacitor IAP implementation stub.
 * Will be connected to @capgo/capacitor-purchases or similar plugin.
 */
import * as mock from './mockIAP'

// 暫定的にモック実装に委譲
export const getProducts = mock.getProducts
/** purchase は指定商品の購入処理を行います */
export const purchase = mock.purchase
/** restorePurchases は過去の購入情報を復元します */
export const restorePurchases = mock.restorePurchases
