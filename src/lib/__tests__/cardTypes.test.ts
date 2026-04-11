import { describe, it, expect } from 'vitest'
import { CARD_TYPES } from '@kenyamaneko/overload-party-game-design-constants'
import {
  getCardTypeIcon,
  getCardTypeBadgeColor,
  CARD_TYPE_ICONS,
  CARD_TYPE_BADGE_COLORS,
} from '../cardTypes'

describe('getCardTypeIcon', () => {
  it.each(CARD_TYPES)('returns a non-fallback icon for %s', (type) => {
    const icon = getCardTypeIcon(type)
    expect(icon).not.toBe('❓')
    expect(icon.length).toBeGreaterThan(0)
  })

  it('returns ❓ for unknown type', () => {
    expect(getCardTypeIcon('UnknownType')).toBe('❓')
  })

  it('has an entry for every CARD_TYPE', () => {
    for (const ct of CARD_TYPES) {
      expect(CARD_TYPE_ICONS).toHaveProperty(ct)
    }
  })
})

describe('getCardTypeBadgeColor', () => {
  it.each(CARD_TYPES)('returns a hex color for %s', (type) => {
    const color = getCardTypeBadgeColor(type)
    expect(color).toMatch(/^#[0-9a-f]{6}$/i)
  })

  it('returns fallback for unknown type', () => {
    expect(getCardTypeBadgeColor('UnknownType')).toBe('#78909c')
  })

  it('has an entry for every CARD_TYPE', () => {
    for (const ct of CARD_TYPES) {
      expect(CARD_TYPE_BADGE_COLORS).toHaveProperty(ct)
    }
  })
})
