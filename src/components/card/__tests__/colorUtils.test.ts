import { describe, it, expect } from 'vitest'
import { mixHexColor, mixBorderColor } from '../colorUtils'

describe('16進数カラーのミックス', () => {
  it('比率 1 のとき、1 色目がそのまま返る', () => {
    expect(mixHexColor('#ff0000', '#0000ff', 1)).toBe('#ff0000')
  })

  it('比率 0 のとき、2 色目がそのまま返る', () => {
    expect(mixHexColor('#ff0000', '#0000ff', 0)).toBe('#0000ff')
  })

  it('比率 0.5 のとき、中間色になる', () => {
    expect(mixHexColor('#ff0000', '#0000ff', 0.5)).toBe('#800080')
  })

  it('成分が 00 と ff の端でも 2 桁で整形される', () => {
    expect(mixHexColor('#000000', '#ffffff', 0.5)).toBe('#808080')
  })
})

describe('ボーダーカラーのミックス', () => {
  it('#222222 との比率 0.25 でミックスされる', () => {
    expect(mixBorderColor('#ff0000', 0.25)).toBe('#591a1a')
  })
})
