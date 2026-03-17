import { describe, it, expect } from 'vitest'
import { calcGameSize } from '../useGameSize'

const ASPECT_W = 9
const ASPECT_H = 19.5
const TARGET_RATIO = ASPECT_W / ASPECT_H

describe('calcGameSize', () => {
  it('returns 0×0 for zero-size container', () => {
    expect(calcGameSize(0, 0)).toEqual({ width: 0, height: 0 })
  })

  it('returns 0×0 for negative dimensions', () => {
    expect(calcGameSize(-100, 800)).toEqual({ width: 0, height: 0 })
  })

  it('maintains 9:19.5 aspect ratio for a wide container (pillarbox)', () => {
    // Container wider than 9:19.5 → width is constrained
    const { width, height } = calcGameSize(1920, 1080)
    expect(height).toBe(1080)
    expect(width).toBe(Math.floor(1080 * TARGET_RATIO))
    // Verify ratio does not exceed target
    expect(width / height).toBeLessThanOrEqual(TARGET_RATIO + 0.001)
  })

  it('maintains 9:19.5 aspect ratio for a tall container (letterbox)', () => {
    // Container much taller than 9:19.5 → width-constrained
    const { width, height } = calcGameSize(300, 900)
    expect(width).toBe(300)
    expect(height).toBe(Math.floor(300 / TARGET_RATIO))
    // Verify ratio does not exceed target
    expect(width / height).toBeLessThanOrEqual(TARGET_RATIO + 0.001)
  })

  it('fits exactly when container matches target ratio', () => {
    const w = 360
    const h = Math.floor(w / TARGET_RATIO)
    const { width, height } = calcGameSize(w, h)
    // Should use full width (letterbox branch, containerRatio <= TARGET_RATIO)
    expect(width).toBe(w)
    expect(height).toBe(h)
  })

  it('game area never exceeds container width', () => {
    const containers = [
      [320, 568],
      [375, 812],
      [390, 844],
      [428, 926],
      [1024, 768],
      [1920, 1080],
    ]
    for (const [cw, ch] of containers) {
      const { width, height } = calcGameSize(cw!, ch!)
      expect(width).toBeLessThanOrEqual(cw!)
      expect(height).toBeLessThanOrEqual(ch!)
    }
  })

  it('game area never exceeds container height', () => {
    const { width, height } = calcGameSize(375, 600)
    expect(width).toBeLessThanOrEqual(375)
    expect(height).toBeLessThanOrEqual(600)
  })
})
