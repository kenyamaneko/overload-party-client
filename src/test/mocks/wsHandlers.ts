import { ws } from 'msw'

/**
 * `useWSConnection` の既定接続先 (`VITE_WS_HOST` 未設定時は `localhost:9001`) に対応する
 * WebSocket モックリンク。個別テストは `server.use(wsLink.addEventListener(...))` で
 * 接続時の挙動を登録する。
 */
export const wsLink = ws.link('ws://localhost:9001/ws')
