import { Capacitor } from '@capacitor/core'
import * as mockIAP from './mockIAP'
import * as capacitorIAP from './capacitorIAP'

const isNative = Capacitor.isNativePlatform()

export const iap = isNative ? capacitorIAP : mockIAP
export type { IAPProduct } from './mockIAP'
