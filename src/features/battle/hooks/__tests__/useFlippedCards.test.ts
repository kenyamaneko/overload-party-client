import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useFlippedCards } from '../useFlippedCards'
import type { Field, OpponentField, DeployedSupport, HiddenDeployedSupport } from '@/types/game'

function makeSupport(id: string, faceUp: boolean): DeployedSupport {
  return { instanceID: id, cardID: 'TEST-0100', artNo: 0, faceUp, deployOrder: 1, effectUsedThisTurn: false, deployingTurnsLeft: 0, effectUsedThisGame: false }
}

function makeHiddenSupport(id: string, faceDown: boolean): HiddenDeployedSupport {
  return { instanceID: id, cardID: 'TEST-0200', artNo: 0, faceDown, peeked: false }
}

function makeField(supports: DeployedSupport[]): Field {
  return {
    frontend: [],
    backend: [],
    support: supports,
  }
}

function makeOpponentField(supports: HiddenDeployedSupport[]): OpponentField {
  return {
    frontend: [],
    backend: [],
    support: supports,
  }
}

describe('カードの反転検出', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('初回レンダリング', () => {
    it.each<[string, Field | null]>([
      ['フィールドが無いとき', null],
      ['すべてのスロットが空のとき', makeField([])],
      ['表向きのカードがあるとき', makeField([makeSupport('s0', true)])],
      ['裏向きのカードがあるとき', makeField([makeSupport('s0', false)])],
    ])('%s、反転したカードは無い', (_label, field) => {
      const { result } = renderHook(() => useFlippedCards(field))
      expect(result.current.size).toBe(0)
    })
  })

  describe('自分のサポートカード', () => {
    it('裏向きから表向きに変わったとき、そのカードが反転として検出される', () => {
      const fieldDown = makeField([makeSupport('s0', false)])
      const fieldUp = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldDown as Field },
      })
      expect(result.current.size).toBe(0)

      rerender({ field: fieldUp as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it.each<[string, boolean]>([
      ['裏向きのままのとき', false],
      ['表向きのままのとき', true],
    ])('%s、反転として検出されない', (_label, faceUp) => {
      const field1 = makeField([makeSupport('s0', faceUp)])
      const field2 = makeField([makeSupport('s0', faceUp)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)
    })

    it('複数枚のうち 1 枚だけが裏向きから表向きに変わったとき、その 1 枚だけが検出される', () => {
      const field1 = makeField([makeSupport('s0', false), makeSupport('s1', true), makeSupport('s2', false)])
      const field2 = makeField([makeSupport('s0', true), makeSupport('s1', true), makeSupport('s2', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })

      expect(result.current.size).toBe(1)
      expect(result.current.has('s0')).toBe(true)
    })
  })

  describe('相手のサポートカード', () => {
    it('裏向きから表向きに変わったとき、そのカードが反転として検出される', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.has('os0')).toBe(true)
    })

    it.each<[string, boolean]>([
      ['裏向きのままのとき', true],
      ['表向きのままのとき', false],
    ])('%s、反転として検出されない', (_label, faceDown) => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', faceDown)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', faceDown)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.size).toBe(0)
    })

    it('複数枚のうち 1 枚だけが裏向きから表向きに変わったとき、その 1 枚だけが検出される', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true), makeHiddenSupport('os1', false), makeHiddenSupport('os2', true)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false), makeHiddenSupport('os1', false), makeHiddenSupport('os2', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })

      expect(result.current.size).toBe(1)
      expect(result.current.has('os0')).toBe(true)
    })
  })

  describe('自分と相手で裏表の扱いが対応する', () => {
    it('自分のカードは裏向きから表向きに変わると反転として検出される', () => {
      const field1 = makeField([makeSupport('s0', false)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('相手のカードは裏向きから表向きに変わると反転として検出される', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.has('os0')).toBe(true)
    })

    it('自分のカードは表向きのままでは反転として検出されない', () => {
      const field1 = makeField([makeSupport('s0', true)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)
    })

    it('相手のカードは表向きのままでは反転として検出されない', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', false)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.size).toBe(0)
    })
  })

  describe('反転の向き', () => {
    it('自分のカードが表向きから裏向きへ逆向きに変わっても、反転として検出されない', () => {
      const fieldUp = makeField([makeSupport('s0', true)])
      const fieldDown = makeField([makeSupport('s0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldUp as Field },
      })
      rerender({ field: fieldDown as Field })
      expect(result.current.size).toBe(0)
    })

    it('相手のカードが表向きから裏向きへ逆向きに変わっても、反転として検出されない', () => {
      const fieldVisible = makeOpponentField([makeHiddenSupport('os0', false)])
      const fieldHidden = makeOpponentField([makeHiddenSupport('os0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldVisible as OpponentField },
      })
      rerender({ field: fieldHidden as OpponentField })
      expect(result.current.size).toBe(0)
    })
  })

  describe('複数枚の同時反転', () => {
    it('自分の 2 枚が同時に裏向きから表向きになったとき、2 枚とも検出される', () => {
      const field1 = makeField([makeSupport('s0', false), makeSupport('s1', false)])
      const field2 = makeField([makeSupport('s0', true), makeSupport('s1', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })

      expect(result.current.size).toBe(2)
      expect(result.current.has('s0')).toBe(true)
      expect(result.current.has('s1')).toBe(true)
    })

    it('自分のサポート 3 スロットすべてが同時に反転したとき、3 枚とも検出される', () => {
      const field1 = makeField([makeSupport('s0', false), makeSupport('s1', false), makeSupport('s2', false)])
      const field2 = makeField([makeSupport('s0', true), makeSupport('s1', true), makeSupport('s2', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(3)
      expect(result.current.has('s0')).toBe(true)
      expect(result.current.has('s1')).toBe(true)
      expect(result.current.has('s2')).toBe(true)
    })

    it('相手の 2 枚が同時に裏向きから表向きになったとき、2 枚とも検出される', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true), makeHiddenSupport('os1', true)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false), makeHiddenSupport('os1', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })

      expect(result.current.size).toBe(2)
      expect(result.current.has('os0')).toBe(true)
      expect(result.current.has('os1')).toBe(true)
    })
  })

  describe('自動クリア', () => {
    it('反転直後はそのカードが反転として検出されている', () => {
      const field1 = makeField([makeSupport('s0', false)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('既定の表示時間 600ms が経過すると反転の検出が解除される', () => {
      const field1 = makeField([makeSupport('s0', false)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)

      act(() => vi.advanceTimersByTime(600))
      expect(result.current.size).toBe(0)
    })

    it('表示時間を 200ms に指定したとき、その経過で反転の検出が解除される', () => {
      const field1 = makeField([makeSupport('s0', false)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field, 200), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)

      act(() => vi.advanceTimersByTime(200))
      expect(result.current.size).toBe(0)
    })

    it('表示時間 1000ms の経過前は反転の検出が保持され、経過後に解除される', () => {
      const field1 = makeField([makeSupport('s0', false)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field, 1000), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })

      act(() => vi.advanceTimersByTime(500))
      expect(result.current.has('s0')).toBe(true)

      act(() => vi.advanceTimersByTime(500))
      expect(result.current.size).toBe(0)
    })

    it('同時に反転した複数のカードが一度に解除される', () => {
      const field1 = makeField([makeSupport('s0', false), makeSupport('s1', false)])
      const field2 = makeField([makeSupport('s0', true), makeSupport('s1', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(2)

      act(() => vi.advanceTimersByTime(600))
      expect(result.current.size).toBe(0)
    })
  })

  describe('カードの出現・除去・差し替え', () => {
    it.each<[string, Field | OpponentField, Field | OpponentField]>([
      ['表向きで出現した自分のカード', makeField([]), makeField([makeSupport('s0', true)])],
      ['裏向きで出現した自分のカード', makeField([]), makeField([makeSupport('s0', false)])],
      ['表向きで出現した相手のカード', makeOpponentField([]), makeOpponentField([makeHiddenSupport('os0', false)])],
      ['裏向きで出現した相手のカード', makeOpponentField([]), makeOpponentField([makeHiddenSupport('os0', true)])],
    ])('%sは反転として扱われない', (_label, field1, field2) => {
      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 },
      })
      rerender({ field: field2 })
      expect(result.current.size).toBe(0)
    })

    it('除去されてから表向きで再追加されたカードは反転として扱われない', () => {
      const field1 = makeField([makeSupport('s0', false)])
      const fieldEmpty = makeField([])
      const field3 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })

      rerender({ field: fieldEmpty as Field })
      expect(result.current.size).toBe(0)

      rerender({ field: field3 as Field })
      expect(result.current.size).toBe(0)
    })

    it('スロットのカードが別のカードに差し替わった後に表向きになったとき、差し替え後のカードが反転として検出される', () => {
      const field1 = makeField([makeSupport('sA', false)])
      const field2 = makeField([makeSupport('sB', false)])
      const field3 = makeField([makeSupport('sB', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })

      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)

      rerender({ field: field3 as Field })
      expect(result.current.has('sB')).toBe(true)
    })

    it('新たに裏向きで配置されたカードは、その後の表向きへの反転が検出される', () => {
      const fieldEmpty = makeField([])
      const fieldDeployed = makeField([makeSupport('s0', false)])
      const fieldFlipped = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldEmpty as Field },
      })

      rerender({ field: fieldDeployed as Field })
      expect(result.current.size).toBe(0)

      rerender({ field: fieldFlipped as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('フィールドが無い状態から配置済みに変わっても、反転として検出されない', () => {
      const populated = makeField([makeSupport('s0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: null as Field | null },
      })
      expect(result.current.size).toBe(0)

      rerender({ field: populated })
      expect(result.current.size).toBe(0)
    })
  })

  describe('固定 3 スロットの空き枠 (null 混在)', () => {
    it('null 混在の盤面 ([カード, null, null]) では、null スロットは検出対象にならず反転集合はそのカード 1 件のみになる', () => {
      const fieldDown: Field = { frontend: [], backend: [], support: [makeSupport('s0', false), null, null] }
      const fieldUp: Field = { frontend: [], backend: [], support: [makeSupport('s0', true), null, null] }

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldDown },
      })
      rerender({ field: fieldUp })

      expect(result.current.size).toBe(1)
      expect(result.current.has('s0')).toBe(true)
    })
  })
})
