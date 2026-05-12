import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { NpcModelEntry as NpcModel } from '@kenyamaneko/overload-party-game-state'
import { api } from '@/lib/api'

export type BattleMode = 'pvp' | 'npc' | 'spectate'

export interface BattleState {
  selectedMode: BattleMode | null
  selectedDeckId: number | null
  selectedNpcModel: string | null
  npcModels: NpcModel[]
  npcModelsLoading: boolean

  setSelectedMode: (mode: BattleMode | null) => void
  setSelectedDeckId: (deckId: number | null) => void
  setSelectedNpcModel: (model: string | null) => void
  fetchNpcModels: () => Promise<void>
  reset: () => void
}

/** useBattleStore はバトルモード選択と NPC モデルを管理するストアです */
export const useBattleStore = create<BattleState>()(
  devtools(
    (set) => ({
      selectedMode: null,
      selectedDeckId: null,
      selectedNpcModel: null,
      npcModels: [],
      npcModelsLoading: false,

      setSelectedMode: (mode) =>
        set({ selectedMode: mode }, undefined, 'battle/setMode'),

      setSelectedDeckId: (deckId) =>
        set({ selectedDeckId: deckId }, undefined, 'battle/setDeckId'),

      setSelectedNpcModel: (model) =>
        set({ selectedNpcModel: model }, undefined, 'battle/setNpcModel'),

      fetchNpcModels: async () => {
        set({ npcModelsLoading: true }, undefined, 'battle/fetchNpcModels:start')
        const res = await api.getNpcModels()
        if (res.ok && res.data) {
          set({ npcModels: res.data.models, npcModelsLoading: false }, undefined, 'battle/fetchNpcModels:ok')
        } else {
          console.error('[BattleStore] fetchNpcModels failed:', res.error)
          set({ npcModelsLoading: false }, undefined, 'battle/fetchNpcModels:error')
        }
      },

      reset: () =>
        set({ selectedMode: null, selectedDeckId: null, selectedNpcModel: null }, undefined, 'battle/reset'),
    }),
    { name: 'BattleStore' },
  ),
)
