import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { PlayerResponse } from '@kenyamaneko/overload-party-api-account'
import type { AnnouncementSummary } from '@kenyamaneko/overload-party-api-support'
import type { NewsListItem } from '@kenyamaneko/overload-party-api-news'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'

export interface PlayerState {
  player: PlayerResponse | null
  announcements: AnnouncementSummary[]
  cloudNews: NewsListItem[]
  isLoading: boolean
  isFactionPending: boolean

  fetchPlayer: () => Promise<void>
  fetchAnnouncements: () => Promise<void>
  fetchCloudNews: () => Promise<void>
  fetchAll: () => Promise<void>
  setFactionPending: (pending: boolean) => void
  setSelectedFaction: (faction: string) => void
  setPremiumStatus: (isPremium: boolean, premiumExpiresAt?: string) => void
}

/** usePlayerStore はプレイヤー情報とホーム画面データを管理するストアです */
export const usePlayerStore = create<PlayerState>()(
  devtools(
    (set) => ({
      player: null,
      announcements: [],
      cloudNews: [],
      isLoading: false,
      isFactionPending: false,

      fetchPlayer: async () => {
        const res = await api.getPlayer()
        if (res.ok && res.data) {
          set({ player: res.data }, undefined, 'player/fetchPlayer:ok')
        } else {
          console.error('[PlayerStore] fetchPlayer failed:', res.error)
          showErrorDialog('common:loadFailed', 'common:loadFailedDetail')
        }
      },

      fetchAnnouncements: async () => {
        const res = await api.getAnnouncements()
        if (res.ok && res.data) {
          set({ announcements: res.data.announcements }, undefined, 'player/fetchAnnouncements:ok')
        } else {
          console.error('[PlayerStore] fetchAnnouncements failed:', res.error)
          showErrorDialog('common:loadFailed', 'common:loadFailedDetail')
        }
      },

      fetchCloudNews: async () => {
        const res = await api.getCloudNews()
        if (res.ok && res.data) {
          set({ cloudNews: res.data.articles }, undefined, 'player/fetchCloudNews:ok')
        } else {
          console.error('[PlayerStore] fetchCloudNews failed:', res.error)
          showErrorDialog('common:loadFailed', 'common:loadFailedDetail')
        }
      },

      fetchAll: async () => {
        set({ isLoading: true }, undefined, 'player/fetchAll:start')
        const store = usePlayerStore.getState()
        await Promise.all([
          store.fetchPlayer(),
          store.fetchAnnouncements(),
          store.fetchCloudNews(),
        ])
        set({ isLoading: false }, undefined, 'player/fetchAll:done')
      },

      setFactionPending: (pending) =>
        set({ isFactionPending: pending }, undefined, 'player/setFactionPending'),

      setSelectedFaction: (faction) =>
        set(
          (state) => ({
            player: state.player
              ? { ...state.player, initial_faction: faction }
              : state.player,
            isFactionPending: false,
          }),
          undefined,
          'player/setSelectedFaction',
        ),

      setPremiumStatus: (isPremium, premiumExpiresAt) =>
        set(
          (state) => ({
            player: state.player
              ? { ...state.player, is_premium: isPremium, premium_expires_at: premiumExpiresAt }
              : state.player,
          }),
          undefined,
          'player/setPremiumStatus',
        ),
    }),
    { name: 'PlayerStore' },
  ),
)
