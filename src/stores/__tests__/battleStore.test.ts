import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useBattleStore } from '@/stores/battleStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'

const NPC_MODELS_PATH = '*/api/v1/npc/models'

const availableModels = [{ model: 'TST-NPC-0001', display_name: 'テストNPC', description: '' }]

describe('NPC モデル一覧の取得', () => {
  beforeEach(() => {
    useBattleStore.setState({ npcModels: [], isNpcModelsLoading: false })
    useErrorDialogStore.getState().clearError()
  })

  it('NPC モデル一覧の取得が 500 で失敗すると、一覧は空のまま読み込み失敗が通知される', async () => {
    server.use(http.get(NPC_MODELS_PATH, () => new HttpResponse(null, { status: 500 })))

    await useBattleStore.getState().fetchNpcModels()

    expect(useBattleStore.getState().npcModels).toEqual([])
    expect(useBattleStore.getState().isNpcModelsLoading).toBe(false)
    expect(useErrorDialogStore.getState().messageKey).toBe('common:loadFailedDetail')
  })

  it('取得に失敗した後で取得し直すと、一覧が埋まり失敗表示は残らない', async () => {
    server.use(http.get(NPC_MODELS_PATH, () => new HttpResponse(null, { status: 500 })))
    await useBattleStore.getState().fetchNpcModels()
    useErrorDialogStore.getState().clearError()

    server.use(http.get(NPC_MODELS_PATH, () => HttpResponse.json({ models: availableModels })))

    await useBattleStore.getState().fetchNpcModels()

    expect(useBattleStore.getState().npcModels).toEqual(availableModels)
    expect(useErrorDialogStore.getState().isOpen).toBe(false)
  })
})
