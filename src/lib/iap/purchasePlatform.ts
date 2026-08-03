import { Capacitor } from '@capacitor/core'
import type { Platform } from '@kenyamaneko/overload-party-api-shop'
import { isStorePurchaseAvailable } from './index'

/**
 * resolvePurchasePlatform は課金に使えるプラットフォームを返します
 * @returns 課金できない環境では null
 */
export function resolvePurchasePlatform(): Platform | null {
  if (!isStorePurchaseAvailable()) return null

  const platform = Capacitor.getPlatform()
  if (platform === 'ios' || platform === 'android') return platform
  return null
}
