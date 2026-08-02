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
    throw new Error(`appNavigator is not registered; cannot navigate to ${to}`)
  }
  appNavigator(to)
}
