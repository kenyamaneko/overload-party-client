import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useScenarioStore } from '@/stores/scenarioStore'
import { api } from '@/lib/api/endpoints'
import type { EpisodeWithStatus } from '@kenyamaneko/overload-party-api-scenario'

const EPISODES_PATH = '*/api/v1/scenarios/episodes'
const COMPLETE_PATH = '*/api/v1/scenarios/episodes/:episodeId/complete'
const SCRIPT_PATH = '*/api/v1/scenarios/episodes/:episodeId/script'

const mockEpisodes: EpisodeWithStatus[] = [
  {
    episode_id: 'she_ep1',
    faction: 'SHE',
    episode_number: 1,
    title: 'SHE 第1章',
    thumbnail_url: null,
    is_unlocked: true,
    is_completed: false,
    lock_reasons: [],
  },
  {
    episode_id: 'she_ep2',
    faction: 'SHE',
    episode_number: 2,
    title: 'SHE 第2章',
    thumbnail_url: null,
    is_unlocked: false,
    is_completed: false,
    lock_reasons: [{ type: 'level', required_level: 6, current_level: 2 }],
  },
]

describe('シナリオストア', () => {
  beforeEach(() => {
    useScenarioStore.setState({
      episodes: [],
      isLoading: false,
    })
  })

  it('初期状態はエピソード一覧が空で、読み込み中でない', () => {
    const state = useScenarioStore.getState()
    expect(state.episodes).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('エピソード一覧の取得', () => {
    it('取得に成功すると、読み込み中を経てエピソード一覧に反映される', async () => {
      server.use(http.get(EPISODES_PATH, () => HttpResponse.json({ episodes: mockEpisodes })))

      const promise = useScenarioStore.getState().fetchEpisodes()
      expect(useScenarioStore.getState().isLoading).toBe(true)

      await promise
      expect(useScenarioStore.getState().isLoading).toBe(false)
      expect(useScenarioStore.getState().episodes).toEqual(mockEpisodes)
    })

    it('取得に失敗すると、読み込みが終わりエピソード一覧は空のまま', async () => {
      server.use(http.get(EPISODES_PATH, () => new HttpResponse(null, { status: 500 })))

      await useScenarioStore.getState().fetchEpisodes()
      expect(useScenarioStore.getState().isLoading).toBe(false)
      expect(useScenarioStore.getState().episodes).toEqual([])
    })
  })

  describe('エピソード完了', () => {
    it('完了に成功すると、エピソード一覧を再取得し、該当エピソードが完了になる', async () => {
      const updatedEpisodes = mockEpisodes.map((ep) =>
        ep.episode_id === 'she_ep1' ? { ...ep, is_completed: true } : ep,
      )
      let capturedEpisodeId: string | undefined

      server.use(
        http.post(COMPLETE_PATH, ({ params }) => {
          capturedEpisodeId = params.episodeId as string
          return HttpResponse.json({ message: 'episode completed', episode_id: 'she_ep1' })
        }),
        http.get(EPISODES_PATH, () => HttpResponse.json({ episodes: updatedEpisodes })),
      )

      await useScenarioStore.getState().completeEpisode('she_ep1')

      expect(capturedEpisodeId).toBe('she_ep1')
      expect(useScenarioStore.getState().episodes[0]!.is_completed).toBe(true)
    })

    it('完了に失敗すると、エピソード一覧は変わらない', async () => {
      useScenarioStore.setState({ episodes: mockEpisodes })
      let capturedEpisodeId: string | undefined

      server.use(
        http.post(COMPLETE_PATH, ({ params }) => {
          capturedEpisodeId = params.episodeId as string
          return new HttpResponse(null, { status: 403 })
        }),
        // re-fetch は完了失敗時には呼ばれない想定だが、呼ばれても未変更を返す
        http.get(EPISODES_PATH, () => HttpResponse.json({ episodes: mockEpisodes })),
      )

      await useScenarioStore.getState().completeEpisode('she_ep1')

      expect(capturedEpisodeId).toBe('she_ep1')
      expect(useScenarioStore.getState().episodes[0]!.is_completed).toBe(false)
    })
  })

  // getScenarioScript はストアのアクションを経由せず StoryPage.tsx から直接呼ばれるため、
  // ストアの状態変化ではなく api.getScenarioScript 自体の戻り値を確認する。
  describe('シナリオ台本の取得', () => {
    it('エピソードと言語を指定して台本を取得できる', async () => {
      let capturedEpisodeId: string | undefined
      let capturedLang: string | null = null
      server.use(
        http.get(SCRIPT_PATH, ({ params, request }) => {
          capturedEpisodeId = params.episodeId as string
          capturedLang = new URL(request.url).searchParams.get('lang')
          return HttpResponse.json({ episode_id: 'she_ep1', script: '# Scene 1\nHello world' })
        }),
      )

      const res = await api.getScenarioScript('she_ep1', 'ja')

      expect(capturedEpisodeId).toBe('she_ep1')
      expect(capturedLang).toBe('ja')
      expect(res.ok).toBe(true)
      expect(res.data?.script).toBe('# Scene 1\nHello world')
    })

    it('存在しないエピソードのときは status 404 のエラーになる', async () => {
      server.use(http.get(SCRIPT_PATH, () => new HttpResponse(null, { status: 404 })))

      const res = await api.getScenarioScript('nonexistent', 'ja')

      expect(res.ok).toBe(false)
      expect(res.status).toBe(404)
    })
  })
})
