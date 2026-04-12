import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export interface ActiveStamp {
  stampNo: number
  playerId: string
  /** true = 相手のスタンプ、false = 自分のスタンプ */
  isOpponent: boolean
}

interface StampState {
  activeStamp: ActiveStamp | null
  showStamp: (stamp: ActiveStamp) => void
  clearStamp: () => void
}

/** useStampStore はスタンプ表示状態を管理するストアです */
export const useStampStore = create<StampState>()(
  devtools(
    (set) => ({
      activeStamp: null,

      showStamp: (stamp) =>
        set({ activeStamp: stamp }, undefined, 'stamp/show'),

      clearStamp: () =>
        set({ activeStamp: null }, undefined, 'stamp/clear'),
    }),
    { name: 'StampStore' },
  ),
)
