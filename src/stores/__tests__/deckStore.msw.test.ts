import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useDeckStore } from '@/stores/deckStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'

const DECKS_PATH = '*/api/v1/cards/decks'

describe('デッキ操作の本文欠落・0 件応答', () => {
  beforeEach(() => {
    useDeckStore.setState({ decks: [], isLoading: false })
    useErrorDialogStore.getState().clearError()
  })

  it('デッキ作成が 200 で本文なしのとき、null が返り一覧は変わらずエラーダイアログが開く', async () => {
    server.use(http.post(DECKS_PATH, () => HttpResponse.json(null)))

    const result = await useDeckStore.getState().createDeck({
      deck_name: 'テストデッキ',
      faction: 'SHE',
      product_id: 'TST-PROD-0001',
      routine_id: 'TST-ROUTINE-0001',
      special_id: 'TST-SPECIAL-0001',
      cards: [],
    })

    expect(result).toBeNull()
    expect(useDeckStore.getState().decks).toEqual([])
    expect(useErrorDialogStore.getState().isOpen).toBe(true)
  })

  it('デッキ一覧の取得が 0 件で成功すると、一覧は空になる', async () => {
    server.use(http.get(DECKS_PATH, () => HttpResponse.json([])))

    await useDeckStore.getState().fetchDecks()

    expect(useDeckStore.getState().decks).toEqual([])
  })
})
