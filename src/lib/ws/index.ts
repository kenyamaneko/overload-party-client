import { createWSClient } from './client'
export { createWSClient } from './client'
export type { WSClient, WSClientConfig, WSEventMap } from './client'

// アプリ全体で1つの WebSocket インスタンスを共有
export const wsClient = createWSClient()
