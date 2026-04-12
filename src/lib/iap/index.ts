import { Capacitor } from '@capacitor/core'
import * as mockIAP from './mockIAP'
import * as capacitorIAP from './capacitorIAP'

const isNative = Capacitor.isNativePlatform()

/** iap はプラットフォーム判定で適切な IAP 実装を提供します */
export const iap = isNative ? capacitorIAP : mockIAP
export type { IAPProduct } from './mockIAP'
