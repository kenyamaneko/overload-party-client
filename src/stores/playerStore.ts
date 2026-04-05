import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { PlayerResponse, Announcement, DailyTip, NewsArticle } from '@/types/api'
import { api } from '@/lib/api'
import { mockAnnouncements, mockDailyTip } from '@/lib/api/mockData'

export interface PlayerState {
  player: PlayerResponse | null
  announcements: Announcement[]
  dailyTip: DailyTip | null
  cloudNews: NewsArticle[]
  isLoading: boolean

  fetchPlayer: () => Promise<void>
  fetchAnnouncements: () => Promise<void>
  fetchDailyTip: () => Promise<void>
  fetchCloudNews: () => Promise<void>
  fetchAll: () => Promise<void>
}

export const usePlayerStore = create<PlayerState>()(
  devtools(
    (set) => ({
      player: null,
      announcements: [],
      dailyTip: null,
      cloudNews: [],
      isLoading: false,

      fetchPlayer: async () => {
        const res = await api.getPlayer()
        if (res.ok && res.data) {
          set({ player: res.data }, undefined, 'player/fetchPlayer:ok')
        } else {
          console.error('[PlayerStore] fetchPlayer failed:', res.error)
        }
      },

      fetchAnnouncements: async () => {
        const res = await api.getAnnouncements()
        if (res.ok && res.data) {
          set({ announcements: res.data }, undefined, 'player/fetchAnnouncements:ok')
        } else {
          set({ announcements: mockAnnouncements }, undefined, 'player/fetchAnnouncements:mock')
        }
      },

      fetchDailyTip: async () => {
        const res = await api.getDailyTip()
        if (res.ok && res.data) {
          set({ dailyTip: res.data }, undefined, 'player/fetchDailyTip:ok')
        } else {
          set({ dailyTip: mockDailyTip }, undefined, 'player/fetchDailyTip:mock')
        }
      },

      fetchCloudNews: async () => {
        const res = await api.getCloudNews()
        if (res.ok && res.data) {
          set({ cloudNews: res.data }, undefined, 'player/fetchCloudNews:ok')
        } else {
          console.error('[PlayerStore] fetchCloudNews failed:', res.error)
        }
      },

      fetchAll: async () => {
        set({ isLoading: true }, undefined, 'player/fetchAll:start')
        const store = usePlayerStore.getState()
        await Promise.all([
          store.fetchPlayer(),
          store.fetchAnnouncements(),
          store.fetchDailyTip(),
          store.fetchCloudNews(),
        ])
        set({ isLoading: false }, undefined, 'player/fetchAll:done')
      },
    }),
    { name: 'PlayerStore' },
  ),
)
