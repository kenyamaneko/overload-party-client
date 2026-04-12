import type { NavigateFunction } from 'react-router-dom'

// React Router の navigate 関数を React ツリー外（WS message handler 等）から
// 使うための holder。AppContent で一度だけ setAppNavigator() で登録する。
let appNavigator: NavigateFunction | null = null

/** setAppNavigator は React ツリー外から navigate を呼ぶための関数を登録します */
export function setAppNavigator(navigate: NavigateFunction | null): void {
  appNavigator = navigate
}

/** navigateApp は登録済みの navigate 関数を使って画面遷移を行います */
export function navigateApp(to: string): void {
  if (!appNavigator) {
    // 実行順序上 AppContent mount 後にしか WS message は流れてこないはずだが、
    // 万一 holder 未設定で呼ばれた場合は握りつぶさずログに残す。
    console.warn('[navigator] appNavigator not set; navigation skipped:', to)
    return
  }
  appNavigator(to)
}
