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
    it.each<{ label: string; field: Field | null }>([
      { label: 'field が null のとき', field: null },
      { label: 'すべてのスロットが空のとき', field: makeField([]) },
      { label: '表向きのカードがあるとき', field: makeField([makeSupport('s0', true)]) },
      { label: '裏向きのカードがあるとき', field: makeField([makeSupport('s0', false)]) },
    ])('$label、反転集合は空になる', ({ field }) => {
      const { result } = renderHook(() => useFlippedCards(field))
      expect(result.current.size).toBe(0)
    })
  })

  describe('プレイヤーの support カード (DeployedSupport)', () => {
    it('faceUp が false から true に変わったとき、その instanceID が反転として検出される', () => {
      const fieldDown = makeField([makeSupport('s0', false)])
      const fieldUp = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldDown as Field },
      })
      expect(result.current.size).toBe(0)

      rerender({ field: fieldUp as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it.each<{ label: string; faceUp: boolean }>([
      { label: 'faceUp が false のままのとき', faceUp: false },
      { label: 'faceUp が true のままのとき', faceUp: true },
    ])('$label、反転として検出されない', ({ faceUp }) => {
      const field1 = makeField([makeSupport('s0', faceUp)])
      const field2 = makeField([makeSupport('s0', faceUp)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)
    })

    it('複数枚のうち 1 枚だけが false から true に変わったとき、その 1 枚だけが検出される', () => {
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

  describe('相手の support カード (HiddenDeployedSupport)', () => {
    it('faceDown が true から false に変わったとき、その instanceID が反転として検出される', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.has('os0')).toBe(true)
    })

    it.each<{ label: string; faceDown: boolean }>([
      { label: 'faceDown が true のままのとき', faceDown: true },
      { label: 'faceDown が false のままのとき', faceDown: false },
    ])('$label、反転として検出されない', ({ faceDown }) => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', faceDown)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', faceDown)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.size).toBe(0)
    })

    it('複数枚のうち 1 枚だけが true から false に変わったとき、その 1 枚だけが検出される', () => {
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

  describe('faceUp と faceDown の等価性', () => {
    it('faceUp=false は hidden 扱いなので、faceUp=true への変化は反転として検出される', () => {
      const field1 = makeField([makeSupport('s0', false)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('faceDown=true は hidden 扱いなので、faceDown=false への変化は反転として検出される', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.has('os0')).toBe(true)
    })

    it('faceUp=true は visible 扱いなので、faceUp=true のままでは反転として検出されない', () => {
      const field1 = makeField([makeSupport('s0', true)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)
    })

    it('faceDown=false は visible 扱いなので、faceDown=false のままでは反転として検出されない', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', false)])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.size).toBe(0)
    })
  })

  describe('反転方向 (hidden→visible のみ検出)', () => {
    it('DeployedSupport が faceUp true→false と逆方向に変わっても、反転として検出されない', () => {
      const fieldUp = makeField([makeSupport('s0', true)])
      const fieldDown = makeField([makeSupport('s0', false)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldUp as Field },
      })
      rerender({ field: fieldDown as Field })
      expect(result.current.size).toBe(0)
    })

    it('HiddenDeployedSupport が faceDown false→true と逆方向に変わっても、反転として検出されない', () => {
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
    it('プレイヤーの 2 枚が同時に false→true になったとき、2 枚とも検出される', () => {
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

    it('プレイヤーの support 3 スロットすべてが同時に反転したとき、3 枚とも検出される', () => {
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

    it('相手の 2 枚が同時に true→false になったとき、2 枚とも検出される', () => {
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
    it('反転直後は反転集合に instanceID が含まれる', () => {
      const field1 = makeField([makeSupport('s0', false)])
      const field2 = makeField([makeSupport('s0', true)])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('デフォルトの表示時間 (600ms) が経過すると反転集合がクリアされる', () => {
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

    it('表示時間を指定したとき、その時間 (200ms) の経過で反転集合がクリアされる', () => {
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

    it('表示時間 (1000ms) の経過前は反転集合が保持され、経過後にクリアされる', () => {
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

    it('同時に反転した複数の instanceID が一度にクリアされる', () => {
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

  describe('カードのライフサイクル (出現・除去・差し替え)', () => {
    it.each<{ label: string; field1: Field | OpponentField; field2: Field | OpponentField }>([
      { label: '表向きで出現したプレイヤーのカード', field1: makeField([]), field2: makeField([makeSupport('s0', true)]) },
      { label: '裏向きで出現したプレイヤーのカード', field1: makeField([]), field2: makeField([makeSupport('s0', false)]) },
      { label: '表向きで出現した相手のカード', field1: makeOpponentField([]), field2: makeOpponentField([makeHiddenSupport('os0', false)]) },
      { label: '裏向きで出現した相手のカード', field1: makeOpponentField([]), field2: makeOpponentField([makeHiddenSupport('os0', true)]) },
    ])('$label は反転として扱われない', ({ field1, field2 }) => {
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

    it('スロットのカードが別 ID に差し替わった後に表向きになったとき、差し替え後のカードが反転として検出される', () => {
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

    it('新たに裏向きで配置されたカードの hidden 状態が記録され、後続の表向きへの反転が検出される', () => {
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

    it('field が null から配置済みに変わっても、反転として検出されない', () => {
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
