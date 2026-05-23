import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export interface ActiveStamp {
  stampNo: number
  playerNum: number
  /** true = 相手のスタンプ、false = 自分のスタンプ */
  isOpponent: boolean
}

interface StampState {
  activeStamp: ActiveStamp | null
  /** 同じスタンプを連続表示する場合に React の key を切り替えるための単調増加シーケンス */
  sequence: number
  showStamp: (stamp: ActiveStamp) => void
  clearStamp: () => void
}

/** useStampStore はスタンプ表示状態を管理するストアです */
export const useStampStore = create<StampState>()(
  devtools(
    (set) => ({
      activeStamp: null,
      sequence: 0,

      showStamp: (stamp) =>
        set(
          (state) => ({ activeStamp: stamp, sequence: state.sequence + 1 }),
          undefined,
          'stamp/show',
        ),

      clearStamp: () =>
        set({ activeStamp: null }, undefined, 'stamp/clear'),
    }),
    { name: 'StampStore' },
  ),
)
