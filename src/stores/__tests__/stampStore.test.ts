import { describe, it, expect, beforeEach } from 'vitest'
import { useStampStore } from '@/stores/stampStore'

describe('スタンプストア', () => {
  beforeEach(() => {
    useStampStore.getState().clearStamp()
  })

  describe('showStamp', () => {
    it('showStamp で activeStamp を設定する', () => {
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

    it('showStamp を続けて呼ぶと直前のスタンプを上書きする', () => {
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
  })

  describe('clearStamp', () => {
    it('clearStamp で activeStamp を null にする', () => {
      useStampStore.getState().showStamp({
        stampNo: 2,
        isOpponent: false,
      })

      useStampStore.getState().clearStamp()

      expect(useStampStore.getState().activeStamp).toBeNull()
    })

    it('activeStamp が既に null のとき clearStamp しても null のまま', () => {
      useStampStore.getState().clearStamp()
      expect(useStampStore.getState().activeStamp).toBeNull()
    })
  })
})
