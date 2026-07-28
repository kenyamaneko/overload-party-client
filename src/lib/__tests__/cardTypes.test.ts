import { describe, it, expect } from 'vitest'
import { CARD_TYPES } from '@kenyamaneko/overload-party-game-design-constants'
import {
  getCardTypeIcon,
  getCardTypeBadgeColor,
  isDataType,
  CARD_TYPE_ICONS,
  CARD_TYPE_BADGE_COLORS,
} from '../cardTypes'

describe('カードタイプアイコンの取得', () => {
  it.each(CARD_TYPES)('カードタイプ %s のとき、フォールバック以外のアイコンを返す', (type) => {
    const icon = getCardTypeIcon(type)
    expect(icon).not.toBe('❓')
    expect(icon.length).toBeGreaterThan(0)
  })

  it('未知のカードタイプのとき、❓ を返す', () => {
    expect(getCardTypeIcon('UnknownType')).toBe('❓')
  })

  it.each(CARD_TYPES)('カードタイプ %s に対応するアイコン定義が存在する', (ct) => {
    expect(CARD_TYPE_ICONS).toHaveProperty(ct)
  })
})

describe('カードタイプバッジ色の取得', () => {
  it.each(CARD_TYPES)('カードタイプ %s のとき、16進数カラーコードを返す', (type) => {
    const color = getCardTypeBadgeColor(type)
    expect(color).toMatch(/^#[0-9a-f]{6}$/i)
  })

  it('未知のカードタイプのとき、フォールバック色 #78909c を返す', () => {
    expect(getCardTypeBadgeColor('UnknownType')).toBe('#78909c')
  })

  it.each(CARD_TYPES)('カードタイプ %s に対応するバッジ色定義が存在する', (ct) => {
    expect(CARD_TYPE_BADGE_COLORS).toHaveProperty(ct)
  })
})

describe('DB/ストレージ系カードタイプの判定', () => {
  it.each(['Database', 'ObjectStorage', 'CacheDB'])('%s は、DB 系と判定される', (type) => {
    expect(isDataType(type)).toBe(true)
  })

  it('Compute は、DB 系と判定されない', () => {
    expect(isDataType('Compute')).toBe(false)
  })

  it('未知のカードタイプは、DB 系と判定されない', () => {
    expect(isDataType('UnknownType')).toBe(false)
  })
})
