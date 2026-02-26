/**
 * Capacitor IAP implementation stub.
 * Will be connected to @capgo/capacitor-purchases or similar plugin.
 */
import * as mock from './mockIAP'

// For now, delegate to mock implementation
export const getProducts = mock.getProducts
export const purchase = mock.purchase
export const restorePurchases = mock.restorePurchases
