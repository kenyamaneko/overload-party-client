import { server } from './server'
import { wsLink } from './wsHandlers'
import type { WSClient } from '@/lib/ws/client'

type ConnectionListener = Parameters<typeof wsLink.addEventListener<'connection'>>[1]
type ServerClient = Parameters<ConnectionListener>[0]['client']

/**
 * 実 {@link WSClient} を MSW の WebSocket モックへ接続する。戻り値の `sendToClient` で
 * サーバ側から任意タイミングでメッセージを送信でき、`receivedByServer` にはクライアントが
 * 実際に送信した内容 (JSON 文字列) が到着順に蓄積される。
 */
export async function connectMockWSClient(client: WSClient, token = 'test-token') {
  const receivedByServer: string[] = []
  let serverClient: ServerClient | undefined

  server.use(
    wsLink.addEventListener('connection', ({ client: c }) => {
      serverClient = c
      c.addEventListener('message', (event) => {
        if (typeof event.data === 'string') receivedByServer.push(event.data)
      })
    }),
  )

  await client.connect('localhost:9001', token)

  return {
    sendToClient: (data: unknown) => {
      if (!serverClient) throw new Error('WS client is not connected yet')
      serverClient.send(JSON.stringify(data))
    },
    receivedByServer,
  }
}
