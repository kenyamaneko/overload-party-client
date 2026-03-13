import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { EpisodeWithStatus } from '@/types/scenario'
import { api } from '@/lib/api/endpoints'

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
        await api.completeScenario(episodeId)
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
