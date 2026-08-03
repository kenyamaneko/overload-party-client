import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useScenarioStore } from '@/stores/scenarioStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import type { EpisodeWithStatus } from '@kenyamaneko/overload-party-api-scenario'

const EPISODES_PATH = '*/api/v1/scenarios/episodes'
const COMPLETE_PATH = '*/api/v1/scenarios/episodes/:episodeId/complete'

const existingEpisodes: EpisodeWithStatus[] = [
  {
    episode_id: 'TST-EP-0001',
    faction: 'SHE',
    episode_number: 1,
    title: 'テストエピソード',
    thumbnail_url: null,
    is_unlocked: true,
    is_completed: false,
    lock_reasons: [],
  },
]

describe('シナリオエピソード取得の本文欠落と完了後再取得の失敗', () => {
  beforeEach(() => {
    useScenarioStore.setState({ episodes: existingEpisodes, isLoading: false })
    useErrorDialogStore.getState().clearError()
  })

  it('エピソード一覧の取得が 200 で本文なしのとき、一覧は変わらず読み込み失敗が通知される', async () => {
    server.use(http.get(EPISODES_PATH, () => HttpResponse.json(null)))

    await useScenarioStore.getState().fetchEpisodes()

    expect(useScenarioStore.getState().episodes).toBe(existingEpisodes)
    expect(useScenarioStore.getState().isLoading).toBe(false)
    expect(useErrorDialogStore.getState().messageKey).toBe('common:loadFailedDetail')
  })

  it('エピソード完了後の一覧再取得が失敗すると、完了前の一覧のまま読み込み失敗が通知される', async () => {
    server.use(
      http.post(COMPLETE_PATH, () => HttpResponse.json({ message: 'ok', episode_id: 'TST-EP-0001' })),
      http.get(EPISODES_PATH, () => new HttpResponse(null, { status: 500 })),
    )

    await useScenarioStore.getState().completeEpisode('TST-EP-0001')

    expect(useScenarioStore.getState().episodes).toBe(existingEpisodes)
    expect(useErrorDialogStore.getState().messageKey).toBe('common:loadFailedDetail')
  })

  it('取得に失敗した後で取得し直すと、一覧が更新され失敗表示は残らない', async () => {
    server.use(http.get(EPISODES_PATH, () => new HttpResponse(null, { status: 500 })))
    await useScenarioStore.getState().fetchEpisodes()
    useErrorDialogStore.getState().clearError()

    const retriedEpisodes: EpisodeWithStatus[] = [
      { ...existingEpisodes[0]!, episode_id: 'TST-EP-0002', episode_number: 2, title: '再取得できたエピソード' },
    ]
    server.use(http.get(EPISODES_PATH, () => HttpResponse.json({ episodes: retriedEpisodes })))

    await useScenarioStore.getState().fetchEpisodes()

    expect(useScenarioStore.getState().episodes).toEqual(retriedEpisodes)
    expect(useErrorDialogStore.getState().isOpen).toBe(false)
  })
})
