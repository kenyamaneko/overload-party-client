import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useScenarioStore } from '@/stores/scenarioStore'
import { api } from '@/lib/api/endpoints'
import type { EpisodeWithStatus } from '@kenyamaneko/overload-party-api-scenario'

vi.mock('@/lib/api/endpoints', () => ({
  api: {
    getScenarios: vi.fn(),
    completeScenario: vi.fn(),
    getScenarioScript: vi.fn(),
  },
}))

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
    vi.clearAllMocks()
  })

  it('初期状態はエピソード一覧が空で、読み込み中でない', () => {
    const state = useScenarioStore.getState()
    expect(state.episodes).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('エピソード一覧の取得', () => {
    it('取得に成功すると、読み込み中を経てエピソード一覧に反映される', async () => {
      vi.mocked(api.getScenarios).mockResolvedValue({
        ok: true,
        data: { episodes: mockEpisodes },
        status: 200,
      })

      const promise = useScenarioStore.getState().fetchEpisodes()
      expect(useScenarioStore.getState().isLoading).toBe(true)

      await promise
      expect(useScenarioStore.getState().isLoading).toBe(false)
      expect(useScenarioStore.getState().episodes).toEqual(mockEpisodes)
    })

    it('取得に失敗すると、読み込みが終わりエピソード一覧は空のまま', async () => {
      vi.mocked(api.getScenarios).mockResolvedValue({
        ok: false,
        error: 'Network error',
        status: 0,
      })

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

      vi.mocked(api.completeScenario).mockResolvedValue({
        ok: true,
        data: { message: 'episode completed', episode_id: 'she_ep1' },
        status: 200,
      })
      vi.mocked(api.getScenarios).mockResolvedValue({
        ok: true,
        data: { episodes: updatedEpisodes },
        status: 200,
      })

      await useScenarioStore.getState().completeEpisode('she_ep1')

      expect(api.completeScenario).toHaveBeenCalledWith('she_ep1')
      expect(api.getScenarios).toHaveBeenCalled()
      expect(useScenarioStore.getState().episodes[0]!.is_completed).toBe(true)
    })

    it('完了に失敗すると、エピソード一覧は変わらない', async () => {
      useScenarioStore.setState({ episodes: mockEpisodes })

      vi.mocked(api.completeScenario).mockResolvedValue({
        ok: false,
        error: 'episode is locked',
        status: 403,
      })
      // re-fetch returns unchanged episodes
      vi.mocked(api.getScenarios).mockResolvedValue({
        ok: true,
        data: { episodes: mockEpisodes },
        status: 200,
      })

      await useScenarioStore.getState().completeEpisode('she_ep1')

      expect(api.completeScenario).toHaveBeenCalledWith('she_ep1')
      expect(useScenarioStore.getState().episodes[0]!.is_completed).toBe(false)
    })
  })

  describe('シナリオ台本の取得', () => {
    it('エピソードと言語を指定して台本を取得できる', async () => {
      vi.mocked(api.getScenarioScript).mockResolvedValue({
        ok: true,
        data: { episode_id: 'she_ep1', script: '# Scene 1\nHello world' },
        status: 200,
      })

      const res = await api.getScenarioScript('she_ep1', 'ja')

      expect(api.getScenarioScript).toHaveBeenCalledWith('she_ep1', 'ja')
      expect(res.ok).toBe(true)
      expect(res.data?.script).toBe('# Scene 1\nHello world')
    })

    it('存在しないエピソードのときは status 404 のエラーになる', async () => {
      vi.mocked(api.getScenarioScript).mockResolvedValue({
        ok: false,
        error: 'episode not found',
        status: 404,
      })

      const res = await api.getScenarioScript('nonexistent', 'ja')

      expect(res.ok).toBe(false)
      expect(res.status).toBe(404)
    })
  })
})
