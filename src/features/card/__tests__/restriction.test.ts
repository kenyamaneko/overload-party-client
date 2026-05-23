import { describe, it, expect } from 'vitest'
import { restrictionCopyCount } from '@/features/card/restriction'
import type { Restriction } from '@kenyamaneko/overload-party-game-design-constants'

describe('restrictionCopyCount', () => {
  it.each<[Restriction, number]>([
    ['unlimited', 3],
    ['limited', 1],
    ['semi_limited', 2],
    ['forbidden', 0],
  ])('returns SSoT copy count for %s', (restriction, expected) => {
    expect(restrictionCopyCount(restriction)).toBe(expected)
  })

  it('throws on unknown value reaching runtime via cast bypass', () => {
    // cast を介して union 外の値が来た場合は silent な unlimited フォールバックではなく
    // throw で停止する仕様の固定。
    expect(() => restrictionCopyCount('ultra' as unknown as Restriction)).toThrow(
      /unknown restriction: ultra/,
    )
  })
})
