import { describe, it, expect, beforeEach } from 'vitest'
import { useStampStore } from '@/stores/stampStore'

describe('スタンプストア', () => {
  beforeEach(() => {
    useStampStore.getState().clearStamp()
  })

  describe('スタンプ表示', () => {
    it('スタンプを表示すると、表示中のスタンプとして反映される', () => {
      useStampStore.getState().showStamp({
        stampNo: 3,
        isOpponent: true,
      })

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp).toEqual({
        stampNo: 3,
        isOpponent: true,
      })
    })

    it('続けて表示すると、直前のスタンプを上書きする', () => {
      useStampStore.getState().showStamp({
        stampNo: 1,
        isOpponent: false,
      })
      useStampStore.getState().showStamp({
        stampNo: 5,
        isOpponent: true,
      })

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp?.stampNo).toBe(5)
      expect(activeStamp?.isOpponent).toBe(true)
    })

    it('同じスタンプを 2 回続けて表示すると、シーケンスが 1 ずつ増える', () => {
      const before = useStampStore.getState().sequence

      useStampStore.getState().showStamp({ stampNo: 3, isOpponent: false })
      expect(useStampStore.getState().sequence).toBe(before + 1)

      useStampStore.getState().showStamp({ stampNo: 3, isOpponent: false })
      expect(useStampStore.getState().sequence).toBe(before + 2)
    })
  })

  describe('スタンプ消去', () => {
    it('消去すると、表示中のスタンプが無くなる', () => {
      useStampStore.getState().showStamp({
        stampNo: 2,
        isOpponent: false,
      })

      useStampStore.getState().clearStamp()

      expect(useStampStore.getState().activeStamp).toBeNull()
    })

    it('表示中のスタンプが無いとき、消去しても無いまま', () => {
      useStampStore.getState().clearStamp()
      expect(useStampStore.getState().activeStamp).toBeNull()
    })
  })
})
