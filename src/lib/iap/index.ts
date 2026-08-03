import { Capacitor } from '@capacitor/core'
import * as mockIAP from './mockIAP'
import * as capacitorIAP from './capacitorIAP'

const isNative = Capacitor.isNativePlatform()

/** iap はプラットフォーム判定で適切な IAP 実装を提供します */
export const iap = isNative ? capacitorIAP : mockIAP
export type { IAPProduct } from './mockIAP'

// TODO(https://github.com/kenyamaneko/overload-party-client/issues/98):
// 課金プラグインを導入したら、プラグインを呼び出せるかどうかを返す
/** isStorePurchaseAvailable はストアの購入処理を呼び出せるかを返します */
export function isStorePurchaseAvailable(): boolean {
  return false
}
