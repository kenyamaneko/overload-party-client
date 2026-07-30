import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useBattleStore } from '@/stores/battleStore'

const NPC_MODELS_PATH = '*/api/v1/npc/models'

describe('NPC モデル一覧の取得', () => {
  beforeEach(() => {
    useBattleStore.setState({ npcModels: [], isNpcModelsLoading: false })
  })

  it('NPC モデル一覧の取得が 500 で失敗すると、一覧は空のまま読み込み中が解除される', async () => {
    server.use(http.get(NPC_MODELS_PATH, () => new HttpResponse(null, { status: 500 })))

    await useBattleStore.getState().fetchNpcModels()

    expect(useBattleStore.getState().npcModels).toEqual([])
    expect(useBattleStore.getState().isNpcModelsLoading).toBe(false)
  })
})
