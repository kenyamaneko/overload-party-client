import { setupServer } from 'msw/node'
import { handlers } from './handlers'

/** テストのネットワーク境界をモックする MSW サーバー。登録ハンドラに従って HTTP 応答を返す。 */
export const server = setupServer(...handlers)
