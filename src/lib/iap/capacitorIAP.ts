// TODO(https://github.com/kenyamaneko/overload-party-client/issues/98):
// 課金プラグインの呼び出しに差し替える。それまではモック実装に委譲する。
import * as mock from './mockIAP'

export const getProducts = mock.getProducts
/** purchase は指定商品の購入処理を行います */
export const purchase = mock.purchase
/** restorePurchases は過去の購入情報を復元します */
export const restorePurchases = mock.restorePurchases
