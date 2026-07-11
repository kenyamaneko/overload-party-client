import { describe, it, expect } from 'vitest'
import { calcGameSize } from '../useGameSize'

const ASPECT_W = 9
const ASPECT_H = 19.5
const TARGET_RATIO = ASPECT_W / ASPECT_H

describe('ゲーム画面サイズの計算', () => {
  it.each([
    { w: 0, h: 0 },
    { w: -100, h: 800 },
  ])('コンテナが $w×$h のとき、0×0 を返す', ({ w, h }) => {
    expect(calcGameSize(w, h)).toEqual({ width: 0, height: 0 })
  })

  it('9:19.5 より横長のコンテナのとき、高さいっぱいに合わせ幅を制約する (pillarbox)', () => {
    const { width, height } = calcGameSize(1920, 1080)
    expect(height).toBe(1080)
    expect(width).toBe(Math.floor(1080 * TARGET_RATIO))
    // 比率がターゲットを超えない
    expect(width / height).toBeLessThanOrEqual(TARGET_RATIO + 0.001)
  })

  it('9:19.5 より縦長のコンテナのとき、幅いっぱいに合わせ高さを制約する (letterbox)', () => {
    const { width, height } = calcGameSize(300, 900)
    expect(width).toBe(300)
    expect(height).toBe(Math.floor(300 / TARGET_RATIO))
    // 比率がターゲットを超えない
    expect(width / height).toBeLessThanOrEqual(TARGET_RATIO + 0.001)
  })

  it('コンテナ比率がターゲットと一致するとき、幅いっぱいに収める', () => {
    const w = 360
    const h = Math.floor(w / TARGET_RATIO)
    const { width, height } = calcGameSize(w, h)
    expect(width).toBe(w)
    expect(height).toBe(h)
  })

  it.each([
    { cw: 320, ch: 568 },
    { cw: 375, ch: 812 },
    { cw: 390, ch: 844 },
    { cw: 428, ch: 926 },
    { cw: 1024, ch: 768 },
    { cw: 1920, ch: 1080 },
    { cw: 375, ch: 600 },
  ])('コンテナが $cw×$ch のとき、game area がコンテナ内に収まる', ({ cw, ch }) => {
    const { width, height } = calcGameSize(cw, ch)
    expect(width).toBeLessThanOrEqual(cw)
    expect(height).toBeLessThanOrEqual(ch)
  })
})
