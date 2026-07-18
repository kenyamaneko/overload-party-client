import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useScenarioStore } from '@/stores/scenarioStore'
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
  })

  it('エピソード一覧の取得が 200 で本文なしのとき、一覧は変わらず読み込み中が解除される', async () => {
    server.use(http.get(EPISODES_PATH, () => HttpResponse.json(null)))

    await useScenarioStore.getState().fetchEpisodes()

    expect(useScenarioStore.getState().episodes).toBe(existingEpisodes)
    expect(useScenarioStore.getState().isLoading).toBe(false)
  })

  it('エピソード完了後の一覧再取得が失敗すると、完了前の一覧のまま変わらない', async () => {
    server.use(
      http.post(COMPLETE_PATH, () => HttpResponse.json({ message: 'ok', episode_id: 'TST-EP-0001' })),
      http.get(EPISODES_PATH, () => new HttpResponse(null, { status: 500 })),
    )

    await useScenarioStore.getState().completeEpisode('TST-EP-0001')

    expect(useScenarioStore.getState().episodes).toBe(existingEpisodes)
  })
})
