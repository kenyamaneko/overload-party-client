import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useCardStore } from '@/stores/cardStore'

const ALL_CARDS_PATH = '*/api/v1/cards/cards/with-ownership'

describe('カード一覧取得の本文欠落・0 件応答', () => {
  beforeEach(() => {
    useCardStore.setState({ allCards: [], ownedCards: [], isLoading: false })
  })

  it('カード一覧の取得が 200 で本文なしのとき、一覧は空になり読み込み中が解除される', async () => {
    server.use(http.get(ALL_CARDS_PATH, () => HttpResponse.json(null)))

    await useCardStore.getState().fetchAllCards()

    expect(useCardStore.getState().allCards).toEqual([])
    expect(useCardStore.getState().isLoading).toBe(false)
  })

  it('カード一覧の取得が 0 件で成功すると、一覧は空になる', async () => {
    server.use(http.get(ALL_CARDS_PATH, () => HttpResponse.json([])))

    await useCardStore.getState().fetchAllCards()

    expect(useCardStore.getState().allCards).toEqual([])
  })
})
