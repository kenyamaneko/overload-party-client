import { describe, it, expect, beforeEach } from 'vitest'
import { useStampStore } from '@/stores/stampStore'

describe('stampStore', () => {
  beforeEach(() => {
    useStampStore.getState().clearStamp()
  })

  describe('showStamp', () => {
    it('should set activeStamp', () => {
      useStampStore.getState().showStamp({
        stampNo: 3,
        playerNum: 1,
        isOpponent: true,
      })

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp).toEqual({
        stampNo: 3,
        playerNum: 1,
        isOpponent: true,
      })
    })

    it('should overwrite previous stamp', () => {
      useStampStore.getState().showStamp({
        stampNo: 1,
        playerNum: 1,
        isOpponent: false,
      })
      useStampStore.getState().showStamp({
        stampNo: 5,
        playerNum: 2,
        isOpponent: true,
      })

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp?.stampNo).toBe(5)
      expect(activeStamp?.playerNum).toBe(2)
      expect(activeStamp?.isOpponent).toBe(true)
    })
  })

  describe('clearStamp', () => {
    it('should clear activeStamp', () => {
      useStampStore.getState().showStamp({
        stampNo: 2,
        playerNum: 1,
        isOpponent: false,
      })

      useStampStore.getState().clearStamp()

      expect(useStampStore.getState().activeStamp).toBeNull()
    })

    it('should be a no-op when already null', () => {
      useStampStore.getState().clearStamp()
      expect(useStampStore.getState().activeStamp).toBeNull()
    })
  })
})
