import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { FactionId, MotivationId } from '@/types/api'

export type NavigationStage = 1 | 2 | 3 | 4 | 5 | 6

export interface NavigationState {
  stage: NavigationStage
  playerName: string
  selectedFaction: FactionId | null
  selectedMotivation: MotivationId | null
  isSubmitting: boolean

  setStage: (stage: NavigationStage) => void
  nextStage: () => void
  setPlayerName: (name: string) => void
  setFaction: (faction: FactionId) => void
  setMotivation: (motivation: MotivationId) => void
  setSubmitting: (submitting: boolean) => void
  reset: () => void
}

export const useNavigationStore = create<NavigationState>()(
  devtools(
    (set, get) => ({
      stage: 1,
      playerName: '',
      selectedFaction: null,
      selectedMotivation: null,
      isSubmitting: false,

      setStage: (stage) =>
        set({ stage }, undefined, 'navigation/setStage'),

      nextStage: () => {
        const current = get().stage
        if (current < 6) {
          set({ stage: (current + 1) as NavigationStage }, undefined, 'navigation/nextStage')
        }
      },

      setPlayerName: (name) =>
        set({ playerName: name }, undefined, 'navigation/setPlayerName'),

      setFaction: (faction) =>
        set({ selectedFaction: faction }, undefined, 'navigation/setFaction'),

      setMotivation: (motivation) =>
        set({ selectedMotivation: motivation }, undefined, 'navigation/setMotivation'),

      setSubmitting: (submitting) =>
        set({ isSubmitting: submitting }, undefined, 'navigation/setSubmitting'),

      reset: () =>
        set(
          { stage: 1, playerName: '', selectedFaction: null, selectedMotivation: null, isSubmitting: false },
          undefined,
          'navigation/reset',
        ),
    }),
    { name: 'NavigationStore' },
  ),
)
