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

  it('初期状態は episodes が空 / isLoading が false', () => {
    const state = useScenarioStore.getState()
    expect(state.episodes).toEqual([])
    expect(state.isLoading).toBe(false)
  })

  describe('fetchEpisodes', () => {
    it('成功時は取得中 isLoading true を経て isLoading false になり episodes を更新する', async () => {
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

    it('失敗時は isLoading false で episodes を空のまま保つ', async () => {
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

  describe('completeEpisode', () => {
    it('成功時は completeScenario を呼び、episodes を再取得して完了状態を反映する', async () => {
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

    it('completeScenario が失敗したとき episodes を更新しない', async () => {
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

  describe('getScenarioScript (API)', () => {
    it('getScenarioScript を episodeId と lang で呼び、script を返す', async () => {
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

    it('存在しない episode のとき status 404 のエラーを返す', async () => {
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
