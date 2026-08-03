import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { NpcModelEntry as NpcModel } from '@kenyamaneko/overload-party-game-state'
import { api } from '@/lib/api'
import { showErrorDialog } from '@/stores/errorDialogStore'

export type BattleMode = 'pvp' | 'npc'

export interface BattleState {
  selectedMode: BattleMode | null
  selectedDeckId: number | null
  selectedNpcModel: string | null
  npcModels: NpcModel[]
  isNpcModelsLoading: boolean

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
      isNpcModelsLoading: false,

      setSelectedMode: (mode) =>
        set({ selectedMode: mode }, undefined, 'battle/setMode'),

      setSelectedDeckId: (deckId) =>
        set({ selectedDeckId: deckId }, undefined, 'battle/setDeckId'),

      setSelectedNpcModel: (model) =>
        set({ selectedNpcModel: model }, undefined, 'battle/setNpcModel'),

      fetchNpcModels: async () => {
        set({ isNpcModelsLoading: true }, undefined, 'battle/fetchNpcModels:start')
        const res = await api.getNpcModels()
        if (res.ok && res.data) {
          set({ npcModels: res.data.models, isNpcModelsLoading: false }, undefined, 'battle/fetchNpcModels:ok')
        } else {
          console.error('[BattleStore] fetchNpcModels failed:', res.error)
          showErrorDialog('common:loadFailed', 'common:loadFailedDetail')
          set({ isNpcModelsLoading: false }, undefined, 'battle/fetchNpcModels:error')
        }
      },

      reset: () =>
        set({ selectedMode: null, selectedDeckId: null, selectedNpcModel: null }, undefined, 'battle/reset'),
    }),
    { name: 'BattleStore' },
  ),
)
