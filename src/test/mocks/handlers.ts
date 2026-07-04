import type { RequestHandler } from 'msw'

/** テスト全体で常時有効にする既定のリクエストハンドラ一覧。個別テストは server.use() でケースごとに追加・上書きする。 */
export const handlers: RequestHandler[] = []
