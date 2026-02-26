import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { FactionId } from '@/generated/constants'

export type BattleMode = 'pvp' | 'npc' | 'spectate'

export interface BattleState {
  selectedMode: BattleMode | null
  selectedDeckId: string | null
  selectedNpcFaction: FactionId | null

  setSelectedMode: (mode: BattleMode | null) => void
  setSelectedDeckId: (deckId: string | null) => void
  setSelectedNpcFaction: (faction: FactionId | null) => void
  reset: () => void
}

export const useBattleStore = create<BattleState>()(
  devtools(
    (set) => ({
      selectedMode: null,
      selectedDeckId: null,
      selectedNpcFaction: null,

      setSelectedMode: (mode) =>
        set({ selectedMode: mode }, undefined, 'battle/setMode'),

      setSelectedDeckId: (deckId) =>
        set({ selectedDeckId: deckId }, undefined, 'battle/setDeckId'),

      setSelectedNpcFaction: (faction) =>
        set({ selectedNpcFaction: faction }, undefined, 'battle/setNpcFaction'),

      reset: () =>
        set({ selectedMode: null, selectedDeckId: null, selectedNpcFaction: null }, undefined, 'battle/reset'),
    }),
    { name: 'BattleStore' },
  ),
)
