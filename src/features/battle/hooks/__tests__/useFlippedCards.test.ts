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

function makeField(supports: (DeployedSupport | null)[]): Field {
  return {
    frontend: [null, null, null],
    backend: [null, null, null],
    support: supports,
  }
}

function makeOpponentField(supports: (HiddenDeployedSupport | null)[]): OpponentField {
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
  // Initial state
  // --------------------------------------------------------
  describe('initial state', () => {
    it('returns empty set for null field', () => {
      const { result } = renderHook(() => useFlippedCards(null))
      expect(result.current.size).toBe(0)
    })

    it('returns empty set for field with all empty slots', () => {
      const { result } = renderHook(() => useFlippedCards(makeField([null, null, null])))
      expect(result.current.size).toBe(0)
    })

    it('returns empty set on first render even if cards are face-up', () => {
      const field = makeField([makeSupport('s0', true), null, null])
      const { result } = renderHook(() => useFlippedCards(field))
      expect(result.current.size).toBe(0)
    })

    it('returns empty set on first render when cards are face-down', () => {
      const field = makeField([makeSupport('s0', false), null, null])
      const { result } = renderHook(() => useFlippedCards(field))
      expect(result.current.size).toBe(0)
    })
  })

  // --------------------------------------------------------
  // Player support cards (DeployedSupport with faceUp)
  // --------------------------------------------------------
  describe('player support cards (DeployedSupport)', () => {
    it('detects flip when faceUp changes from false to true', () => {
      const fieldDown = makeField([makeSupport('s0', false), null, null])
      const fieldUp = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldDown as Field },
      })
      expect(result.current.size).toBe(0)

      rerender({ field: fieldUp as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('does not detect flip when faceUp stays false', () => {
      const field1 = makeField([makeSupport('s0', false), null, null])
      const field2 = makeField([makeSupport('s0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)
    })

    it('does not detect flip when faceUp stays true', () => {
      const field1 = makeField([makeSupport('s0', true), null, null])
      const field2 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)
    })

    it('detects only the card that flipped in mixed states', () => {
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

  // --------------------------------------------------------
  // Opponent support cards (HiddenDeployedSupport with faceDown)
  // --------------------------------------------------------
  describe('opponent support cards (HiddenDeployedSupport)', () => {
    it('detects flip when faceDown changes from true to false', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true), null, null])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.has('os0')).toBe(true)
    })

    it('does not detect flip when faceDown stays true', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true), null, null])
      const field2 = makeOpponentField([makeHiddenSupport('os0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.size).toBe(0)
    })

    it('does not detect flip when faceDown stays false', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', false), null, null])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.size).toBe(0)
    })

    it('detects only the card that flipped among multiple opponent supports', () => {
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

  // --------------------------------------------------------
  // faceUp/faceDown equivalence
  // --------------------------------------------------------
  describe('faceUp/faceDown equivalence', () => {
    it('treats DeployedSupport faceUp=false as hidden', () => {
      const field1 = makeField([makeSupport('s0', false), null, null])
      const field2 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      // faceUp=false is hidden, so transitioning to faceUp=true should be a flip
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('treats HiddenDeployedSupport faceDown=true as hidden', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true), null, null])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      // faceDown=true is hidden, so transitioning to faceDown=false should be a flip
      rerender({ field: field2 as OpponentField })
      expect(result.current.has('os0')).toBe(true)
    })

    it('treats DeployedSupport faceUp=true as visible (not hidden)', () => {
      const field1 = makeField([makeSupport('s0', true), null, null])
      const field2 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      // Already visible, no transition, no flip
      expect(result.current.size).toBe(0)
    })

    it('treats HiddenDeployedSupport faceDown=false as visible (not hidden)', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', false), null, null])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      // Already visible, no transition, no flip
      expect(result.current.size).toBe(0)
    })
  })

  // --------------------------------------------------------
  // Flip direction — only hidden→visible is detected
  // --------------------------------------------------------
  describe('flip direction', () => {
    it('does not detect reverse flip for DeployedSupport (faceUp true→false)', () => {
      const fieldUp = makeField([makeSupport('s0', true), null, null])
      const fieldDown = makeField([makeSupport('s0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldUp as Field },
      })
      rerender({ field: fieldDown as Field })
      expect(result.current.size).toBe(0)
    })

    it('does not detect reverse flip for HiddenDeployedSupport (faceDown false→true)', () => {
      const fieldVisible = makeOpponentField([makeHiddenSupport('os0', false), null, null])
      const fieldHidden = makeOpponentField([makeHiddenSupport('os0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldVisible as OpponentField },
      })
      rerender({ field: fieldHidden as OpponentField })
      expect(result.current.size).toBe(0)
    })
  })

  // --------------------------------------------------------
  // Multiple simultaneous flips
  // --------------------------------------------------------
  describe('multiple simultaneous flips', () => {
    it('detects two cards flipping at the same time', () => {
      const field1 = makeField([makeSupport('s0', false), makeSupport('s1', false), null])
      const field2 = makeField([makeSupport('s0', true), makeSupport('s1', true), null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })

      expect(result.current.size).toBe(2)
      expect(result.current.has('s0')).toBe(true)
      expect(result.current.has('s1')).toBe(true)
    })

    it('detects all three support slots flipping at once', () => {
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

    it('detects multiple opponent cards flipping at once', () => {
      const field1 = makeOpponentField([makeHiddenSupport('os0', true), makeHiddenSupport('os1', true), null])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false), makeHiddenSupport('os1', false), null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })

      expect(result.current.size).toBe(2)
      expect(result.current.has('os0')).toBe(true)
      expect(result.current.has('os1')).toBe(true)
    })
  })

  // --------------------------------------------------------
  // Auto-clear behavior
  // --------------------------------------------------------
  describe('auto-clear behavior', () => {
    it('flipped IDs are present immediately after the flip', () => {
      const field1 = makeField([makeSupport('s0', false), null, null])
      const field2 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('clears flipped IDs after the default duration (600ms)', () => {
      const field1 = makeField([makeSupport('s0', false), null, null])
      const field2 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)

      act(() => vi.advanceTimersByTime(600))
      expect(result.current.size).toBe(0)
    })

    it('uses custom duration when provided', () => {
      const field1 = makeField([makeSupport('s0', false), null, null])
      const field2 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field, 200), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.has('s0')).toBe(true)

      act(() => vi.advanceTimersByTime(200))
      expect(result.current.size).toBe(0)
    })

    it('flipped IDs persist before the duration elapses', () => {
      const field1 = makeField([makeSupport('s0', false), null, null])
      const field2 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field, 1000), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })

      act(() => vi.advanceTimersByTime(500))
      expect(result.current.has('s0')).toBe(true)

      act(() => vi.advanceTimersByTime(500))
      expect(result.current.size).toBe(0)
    })

    it('clears all simultaneously flipped IDs at once', () => {
      const field1 = makeField([makeSupport('s0', false), makeSupport('s1', false), null])
      const field2 = makeField([makeSupport('s0', true), makeSupport('s1', true), null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(2)

      act(() => vi.advanceTimersByTime(600))
      expect(result.current.size).toBe(0)
    })
  })

  // --------------------------------------------------------
  // Card lifecycle — appearing, removed, replaced
  // --------------------------------------------------------
  describe('card lifecycle', () => {
    it('does not flag a newly appearing face-up card as flipped', () => {
      const field1 = makeField([null, null, null])
      const field2 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)
    })

    it('does not flag a newly appearing face-down card as flipped', () => {
      const field1 = makeField([null, null, null])
      const field2 = makeField([makeSupport('s0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })
      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)
    })

    it('does not flag a newly appearing visible opponent card as flipped', () => {
      const field1 = makeOpponentField([null, null, null])
      const field2 = makeOpponentField([makeHiddenSupport('os0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.size).toBe(0)
    })

    it('does not flag a newly appearing hidden opponent card as flipped', () => {
      const field1 = makeOpponentField([null, null, null])
      const field2 = makeOpponentField([makeHiddenSupport('os0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as OpponentField },
      })
      rerender({ field: field2 as OpponentField })
      expect(result.current.size).toBe(0)
    })

    it('does not flag card that was removed and re-added as face-up', () => {
      const field1 = makeField([makeSupport('s0', false), null, null])
      const fieldEmpty = makeField([null, null, null])
      const field3 = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })

      rerender({ field: fieldEmpty as Field })
      expect(result.current.size).toBe(0)

      rerender({ field: field3 as Field })
      expect(result.current.size).toBe(0)
    })

    it('detects flip for a card replaced with a different ID', () => {
      // Slot has card A (hidden), then card B (hidden), then card B flips to visible
      const field1 = makeField([makeSupport('sA', false), null, null])
      const field2 = makeField([makeSupport('sB', false), null, null])
      const field3 = makeField([makeSupport('sB', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: field1 as Field },
      })

      rerender({ field: field2 as Field })
      expect(result.current.size).toBe(0)

      rerender({ field: field3 as Field })
      expect(result.current.has('sB')).toBe(true)
    })

    it('tracks hidden state from a newly deployed face-down card for future flip detection', () => {
      // Empty -> deploy face-down -> flip face-up
      const fieldEmpty = makeField([null, null, null])
      const fieldDeployed = makeField([makeSupport('s0', false), null, null])
      const fieldFlipped = makeField([makeSupport('s0', true), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: fieldEmpty as Field },
      })

      rerender({ field: fieldDeployed as Field })
      expect(result.current.size).toBe(0)

      rerender({ field: fieldFlipped as Field })
      expect(result.current.has('s0')).toBe(true)
    })

    it('handles field transitioning from null to populated', () => {
      const populated = makeField([makeSupport('s0', false), null, null])

      const { result, rerender } = renderHook(({ field }) => useFlippedCards(field), {
        initialProps: { field: null as Field | null },
      })
      expect(result.current.size).toBe(0)

      rerender({ field: populated })
      expect(result.current.size).toBe(0)
    })
  })
})
