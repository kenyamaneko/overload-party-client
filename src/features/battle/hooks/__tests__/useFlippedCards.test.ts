import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useFlippedCards } from '../useFlippedCards'
import type { Field, OpponentField, SupportInstance, HiddenSupportInstance } from '@/types/game'

function makeSupport(id: string, faceDown: boolean): SupportInstance {
  return { instanceId: id, cardId: 'TEST-0100', artNo: 0, faceDown, deployOrder: 1, effectUsedThisTurn: false }
}

function makeHiddenSupport(id: string, faceDown: boolean): HiddenSupportInstance {
  return { instanceId: id, cardId: 'TEST-0200', artNo: 0, faceDown, peeked: false }
}

function makeField(supports: (SupportInstance | null)[]): Field {
  return {
    frontend: [null, null, null],
    backend: [null, null, null],
    support: supports,
  }
}

function makeOpponentField(supports: (HiddenSupportInstance | null)[]): OpponentField {
  return {
    frontend: [null, null, null],
    backend: [null, null, null],
    support: supports,
  }
}

describe('useFlippedCards', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // --------------------------------------------------------
  // Basic behavior
  // --------------------------------------------------------
  it('returns empty set for null field', () => {
    const { result } = renderHook(() => useFlippedCards(null))
    expect(result.current.size).toBe(0)
  })

  it('returns empty set for field with no support cards', () => {
    const { result } = renderHook(() => useFlippedCards(makeField([null, null, null])))
    expect(result.current.size).toBe(0)
  })

  it('returns empty set on initial render (no previous state to compare)', () => {
    const field = makeField([makeSupport('s0', false), null, null])
    const { result } = renderHook(() => useFlippedCards(field))
    // First render: no previous state, so nothing detected as flipped
    expect(result.current.size).toBe(0)
  })

  // --------------------------------------------------------
  // Flip detection: faceDown=true → faceDown=false
  // --------------------------------------------------------
  it('detects a card flipping from face-down to face-up', () => {
    const fieldDown = makeField([makeSupport('s0', true), null, null])
    const fieldUp = makeField([makeSupport('s0', false), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: fieldDown as Field },
    })

    // Initial: face-down, no flip
    expect(result.current.size).toBe(0)

    // Update: face-up → flip detected
    rerender({ field: fieldUp as Field })
    expect(result.current.has('s0')).toBe(true)
  })

  it('does not detect flip when card stays face-down', () => {
    const field1 = makeField([makeSupport('s0', true), null, null])
    const field2 = makeField([makeSupport('s0', true), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: field1 as Field },
    })
    rerender({ field: field2 as Field })
    expect(result.current.size).toBe(0)
  })

  it('does not detect flip when card stays face-up', () => {
    const field1 = makeField([makeSupport('s0', false), null, null])
    const field2 = makeField([makeSupport('s0', false), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: field1 as Field },
    })
    rerender({ field: field2 as Field })
    expect(result.current.size).toBe(0)
  })

  it('does not detect reverse flip (face-up → face-down)', () => {
    const fieldUp = makeField([makeSupport('s0', false), null, null])
    const fieldDown = makeField([makeSupport('s0', true), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: fieldUp as Field },
    })
    rerender({ field: fieldDown as Field })
    expect(result.current.size).toBe(0)
  })

  // --------------------------------------------------------
  // Multiple cards
  // --------------------------------------------------------
  it('detects multiple cards flipping simultaneously', () => {
    const fieldDown = makeField([makeSupport('s0', true), makeSupport('s1', true), null])
    const fieldUp = makeField([makeSupport('s0', false), makeSupport('s1', false), null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: fieldDown as Field },
    })
    rerender({ field: fieldUp as Field })

    expect(result.current.size).toBe(2)
    expect(result.current.has('s0')).toBe(true)
    expect(result.current.has('s1')).toBe(true)
  })

  it('detects only flipped cards when mixed states exist', () => {
    const field1 = makeField([makeSupport('s0', true), makeSupport('s1', false), makeSupport('s2', true)])
    // s0: faceDown→faceUp (flip), s1: stays faceUp (no flip), s2: stays faceDown (no flip)
    const field2 = makeField([makeSupport('s0', false), makeSupport('s1', false), makeSupport('s2', true)])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: field1 as Field },
    })
    rerender({ field: field2 as Field })

    expect(result.current.size).toBe(1)
    expect(result.current.has('s0')).toBe(true)
  })

  // --------------------------------------------------------
  // All 3 slots (boundary: max slots)
  // --------------------------------------------------------
  it('detects flips across all 3 support slots', () => {
    const field1 = makeField([makeSupport('s0', true), makeSupport('s1', true), makeSupport('s2', true)])
    const field2 = makeField([makeSupport('s0', false), makeSupport('s1', false), makeSupport('s2', false)])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: field1 as Field },
    })
    rerender({ field: field2 as Field })
    expect(result.current.size).toBe(3)
  })

  // --------------------------------------------------------
  // Duration / auto-clear
  // --------------------------------------------------------
  it('clears flipped IDs after default duration (600ms)', () => {
    const fieldDown = makeField([makeSupport('s0', true), null, null])
    const fieldUp = makeField([makeSupport('s0', false), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: fieldDown as Field },
    })
    rerender({ field: fieldUp as Field })
    expect(result.current.has('s0')).toBe(true)

    // Advance just under 600ms — still showing
    act(() => vi.advanceTimersByTime(599))
    expect(result.current.has('s0')).toBe(true)

    // Advance past 600ms — cleared
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.size).toBe(0)
  })

  it('uses custom duration when provided', () => {
    const fieldDown = makeField([makeSupport('s0', true), null, null])
    const fieldUp = makeField([makeSupport('s0', false), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field, 200), {
      initialProps: { field: fieldDown as Field },
    })
    rerender({ field: fieldUp as Field })

    act(() => vi.advanceTimersByTime(199))
    expect(result.current.has('s0')).toBe(true)

    act(() => vi.advanceTimersByTime(1))
    expect(result.current.size).toBe(0)
  })

  // --------------------------------------------------------
  // Opponent field (HiddenSupportInstance)
  // --------------------------------------------------------
  it('works with opponent field (HiddenSupportInstance)', () => {
    const field1 = makeOpponentField([makeHiddenSupport('os0', true), null, null])
    const field2 = makeOpponentField([makeHiddenSupport('os0', false), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: field1 as OpponentField },
    })
    rerender({ field: field2 as OpponentField })
    expect(result.current.has('os0')).toBe(true)
  })

  // --------------------------------------------------------
  // New card appearing (not previously tracked)
  // --------------------------------------------------------
  it('does not flag newly appearing face-up card as flipped', () => {
    // Initially no card in slot, then a face-up card appears
    const field1 = makeField([null, null, null])
    const field2 = makeField([makeSupport('s0', false), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: field1 as Field },
    })
    rerender({ field: field2 as Field })

    // Should not be detected as flip — there was no prior faceDown=true
    expect(result.current.size).toBe(0)
  })

  it('does not flag newly appearing face-down card as flipped', () => {
    const field1 = makeField([null, null, null])
    const field2 = makeField([makeSupport('s0', true), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: field1 as Field },
    })
    rerender({ field: field2 as Field })
    expect(result.current.size).toBe(0)
  })

  // --------------------------------------------------------
  // Card removed then re-added
  // --------------------------------------------------------
  it('does not flag card that was removed and re-added as face-up', () => {
    const field1 = makeField([makeSupport('s0', true), null, null])
    const fieldEmpty = makeField([null, null, null])
    const field3 = makeField([makeSupport('s0', false), null, null])

    const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
      initialProps: { field: field1 as Field },
    })

    // Remove the card
    rerender({ field: fieldEmpty as Field })
    expect(result.current.size).toBe(0)

    // Re-add as face-up — previous ref is cleared, so no flip detected
    rerender({ field: field3 as Field })
    expect(result.current.size).toBe(0)
  })
})
