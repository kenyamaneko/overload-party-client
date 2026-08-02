import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { EpisodeWithStatus } from '@kenyamaneko/overload-party-api-scenario'
import { api } from '@/lib/api/endpoints'
import { showErrorDialog } from '@/stores/errorDialogStore'

export interface ScenarioState {
  episodes: EpisodeWithStatus[]
  isLoading: boolean

  fetchEpisodes: () => Promise<void>
  completeEpisode: (episodeId: string) => Promise<void>
}

/** useScenarioStore はシナリオエピソード一覧と完了状態を管理するストアです */
export const useScenarioStore = create<ScenarioState>()(
  devtools(
    (set) => ({
      episodes: [],
      isLoading: false,

      fetchEpisodes: async () => {
        set({ isLoading: true }, undefined, 'scenario/fetchEpisodes:start')
        const res = await api.getScenarios()
        if (res.ok && res.data) {
          set({ episodes: res.data.episodes, isLoading: false }, undefined, 'scenario/fetchEpisodes:ok')
        } else {
          console.error('[ScenarioStore] fetchEpisodes failed:', res.error)
          showErrorDialog('common:loadFailed', 'common:loadFailedDetail')
          set({ isLoading: false }, undefined, 'scenario/fetchEpisodes:error')
        }
      },

      completeEpisode: async (episodeId) => {
        const completeRes = await api.completeScenario(episodeId)
        if (!completeRes.ok) {
          console.error('[ScenarioStore] completeScenario failed:', completeRes.error)
          showErrorDialog('common:error', 'scenario:saveFailed')
          return
        }
        // 完了状態と新たにアンロックされたエピソードを更新するために再取得
        await useScenarioStore.getState().fetchEpisodes()
      },
    }),
    { name: 'ScenarioStore' },
  ),
)
