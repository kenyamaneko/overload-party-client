import { describe, it, expect } from 'vitest'
import { calcGameSize } from '../useGameSize'

const ASPECT_W = 9
const ASPECT_H = 19.5
const TARGET_RATIO = ASPECT_W / ASPECT_H

describe('ゲーム画面サイズの計算', () => {
  it.each<[number, number]>([
    [0, 0],
    [-100, 800],
  ])('コンテナが %i×%i のとき、0×0 を返す', (w, h) => {
    expect(calcGameSize(w, h)).toEqual({ width: 0, height: 0 })
  })

  it('9:19.5 より横長のコンテナのとき、高さいっぱいに合わせ幅を制約する', () => {
    const { width, height } = calcGameSize(1920, 1080)
    expect(height).toBe(1080)
    expect(width).toBe(Math.floor(1080 * TARGET_RATIO))
    // 比率がターゲットを超えない
    expect(width / height).toBeLessThanOrEqual(TARGET_RATIO + 0.001)
  })

  it('9:19.5 より縦長のコンテナのとき、幅いっぱいに合わせ高さを制約する', () => {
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

  it.each<[number, number]>([
    [320, 568],
    [375, 812],
    [390, 844],
    [428, 926],
    [1024, 768],
    [1920, 1080],
    [375, 600],
  ])('コンテナが %i×%i のとき、ゲーム画面がコンテナ内に収まる', (cw, ch) => {
    const { width, height } = calcGameSize(cw, ch)
    expect(width).toBeLessThanOrEqual(cw)
    expect(height).toBeLessThanOrEqual(ch)
  })
})
