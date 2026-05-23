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
        isOpponent: true,
      })

      const { activeStamp } = useStampStore.getState()
      expect(activeStamp).toEqual({
        stampNo: 3,
        isOpponent: true,
      })
    })

    it('should overwrite previous stamp', () => {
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
    it('should clear activeStamp', () => {
      useStampStore.getState().showStamp({
        stampNo: 2,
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
