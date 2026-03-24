import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { EpisodeWithStatus } from '@/types/scenario'
import { api } from '@/lib/api/endpoints'
import { showErrorDialog } from '@/stores/errorDialogStore'
import i18n from '@/i18n'

export interface ScenarioState {
  episodes: EpisodeWithStatus[]
  isLoading: boolean

  fetchEpisodes: () => Promise<void>
  completeEpisode: (episodeId: string) => Promise<void>
}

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
          set({ isLoading: false }, undefined, 'scenario/fetchEpisodes:error')
        }
      },

      completeEpisode: async (episodeId) => {
        const completeRes = await api.completeScenario(episodeId)
        if (!completeRes.ok) {
          console.error('[ScenarioStore] completeScenario failed:', completeRes.error)
          showErrorDialog(i18n.t('common:error'), i18n.t('scenario:saveFailed'))
          return
        }
        // Re-fetch to update completion and newly unlocked episodes
        const res = await api.getScenarios()
        if (res.ok && res.data) {
          set({ episodes: res.data.episodes }, undefined, 'scenario/completeEpisode:ok')
        }
      },
    }),
    { name: 'ScenarioStore' },
  ),
)
