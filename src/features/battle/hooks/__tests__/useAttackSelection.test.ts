import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAttackSelection } from '../useAttackSelection'
import type { Field, OpponentField, DeployedResource } from '@/types/game'

// --- Helpers ---

function makeResource(id: string, overrides?: Partial<DeployedResource>): DeployedResource {
  return {
    instanceID: id,
    cardID: 'TEST-0101',
    artNo: 0,
    rank: 'small',
    instanceFamily: '',
    currentAV: 500,
    maxAV: 500,
    currentTP: 700,
    maxTP: 700,
    currentYield: 0,
    maxYield: 0,
    damage: 0,
    temporaryEffects: [],
    monetizedAmount: 0,
    hasAttacked: false,
    effectUsedThisTurn: false,
    deployedOnTurn: 1,
    deployOrder: 1,
    faceUp: true,
    elasticBonus: 0,
    deployingTurnsLeft: 0,
    effectUsedThisGame: false,
    lastAttackTurn: 0,
    ...overrides,
  }
}

function makeMyField(frontends: (DeployedResource | null)[] = [null, null, null]): Field {
  return {
    frontend: frontends,
    backend: [null, null, null],
    support: [null, null, null],
  }
}

function makeOpponentField(frontends: (DeployedResource | null)[] = [null, null, null]): OpponentField {
  return {
    frontend: frontends,
    backend: [null, null, null],
    support: [null, null, null],
  }
}

const defaultOptions = {
  currentPhase: 'battle' as string | null,
  currentTurn: 3,
  isMyTurn: true,
  isAnimating: false,
  myField: makeMyField([makeResource('f0'), makeResource('f1'), null]),
  opponentField: makeOpponentField([makeResource('of0'), makeResource('of1'), null]),
  attackableIds: new Set(['f0', 'f1']),
  canAttackWith: vi.fn((id: string) => {
    if (id === 'f0') return ['of0', 'of1']
    if (id === 'f1') return ['of0']
    return []
  }),
  attack: vi.fn(),
}

function renderAttackSelection(overrides?: Partial<typeof defaultOptions>) {
  const opts = { ...defaultOptions, ...overrides }
  // Reset mocks
  if (!overrides?.canAttackWith) opts.canAttackWith = vi.fn(defaultOptions.canAttackWith)
  if (!overrides?.attack) opts.attack = vi.fn()
  return renderHook(() => useAttackSelection(opts))
}

describe('useAttackSelection', () => {
  // --------------------------------------------------------
  // Initial state
  // --------------------------------------------------------
  it('starts with no attacker selected and empty targets', () => {
    const { result } = renderAttackSelection()
    expect(result.current.selectedAttackerId).toBeNull()
    expect(result.current.attackTargetIds.size).toBe(0)
  })

  // --------------------------------------------------------
  // Selecting an attacker
  // --------------------------------------------------------
  describe('handleMyFieldClick — attacker selection', () => {
    it('selects an attackable card and populates targets', () => {
      const canAttackWith = vi.fn(() => ['of0', 'of1'])
      const { result } = renderAttackSelection({ canAttackWith })

      act(() => result.current.handleMyFieldClick('frontend', 0))

      expect(result.current.selectedAttackerId).toBe('f0')
      expect(result.current.attackTargetIds).toEqual(new Set(['of0', 'of1']))
      expect(canAttackWith).toHaveBeenCalledWith('f0')
    })

    it('deselects when clicking the same attacker again (toggle)', () => {
      const { result } = renderAttackSelection()

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
      expect(result.current.attackTargetIds.size).toBe(0)
    })

    it('switches attacker when clicking a different attackable card', () => {
      const canAttackWith = vi.fn((id: string) =>
        id === 'f0' ? ['of0', 'of1'] : ['of0'],
      )
      const { result } = renderAttackSelection({ canAttackWith })

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')
      expect(result.current.attackTargetIds).toEqual(new Set(['of0', 'of1']))

      act(() => result.current.handleMyFieldClick('frontend', 1))
      expect(result.current.selectedAttackerId).toBe('f1')
      expect(result.current.attackTargetIds).toEqual(new Set(['of0']))
    })

    it('ignores click on non-attackable card', () => {
      const { result } = renderAttackSelection({
        attackableIds: new Set(['f0']), // f1 is not attackable
      })

      act(() => result.current.handleMyFieldClick('frontend', 1))
      expect(result.current.selectedAttackerId).toBeNull()
    })

    it('ignores click on empty slot', () => {
      const { result } = renderAttackSelection()
      act(() => result.current.handleMyFieldClick('frontend', 2)) // null slot
      expect(result.current.selectedAttackerId).toBeNull()
    })

    it('ignores click on backend zone (only frontend can attack)', () => {
      const myField = makeMyField()
      myField.backend = [makeResource('b0'), null, null]
      const { result } = renderAttackSelection({
        myField,
        attackableIds: new Set(), // backend cards can't attack
      })

      act(() => result.current.handleMyFieldClick('backend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
    })
  })

  // --------------------------------------------------------
  // Phase/turn guards
  // --------------------------------------------------------
  describe('phase and turn guards', () => {
    it('ignores clicks when phase is not battle', () => {
      const { result } = renderAttackSelection({ currentPhase: 'main' })
      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
    })

    it('ignores clicks when phase is null', () => {
      const { result } = renderAttackSelection({ currentPhase: null })
      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
    })

    it('ignores clicks when not my turn', () => {
      const { result } = renderAttackSelection({ isMyTurn: false })
      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
    })

    it('ignores clicks when animating', () => {
      const { result } = renderAttackSelection({ isAnimating: true })
      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
    })

    it('ignores clicks when myField is null', () => {
      const { result } = renderAttackSelection({ myField: undefined })
      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
    })
  })

  // --------------------------------------------------------
  // Attacking a target
  // --------------------------------------------------------
  describe('handleOpponentFieldClick — executing attack', () => {
    it('calls attack callback and clears selection on valid target', () => {
      const attack = vi.fn()
      const { result } = renderAttackSelection({ attack })

      // Select attacker
      act(() => result.current.handleMyFieldClick('frontend', 0))

      // Click valid target
      act(() => result.current.handleOpponentFieldClick('frontend', 0))

      expect(attack).toHaveBeenCalledWith('f0', 'of0')
      expect(result.current.selectedAttackerId).toBeNull()
      expect(result.current.attackTargetIds.size).toBe(0)
    })

    it('ignores click on non-target opponent card', () => {
      const canAttackWith = vi.fn(() => ['of0']) // only of0 is valid target
      const attack = vi.fn()
      const { result } = renderAttackSelection({ canAttackWith, attack })

      act(() => result.current.handleMyFieldClick('frontend', 0))
      act(() => result.current.handleOpponentFieldClick('frontend', 1)) // of1 is not valid target

      expect(attack).not.toHaveBeenCalled()
      // Selection should remain (player missed target, can retry)
      expect(result.current.selectedAttackerId).toBe('f0')
    })

    it('ignores click on empty opponent slot', () => {
      const attack = vi.fn()
      const { result } = renderAttackSelection({ attack })

      act(() => result.current.handleMyFieldClick('frontend', 0))
      act(() => result.current.handleOpponentFieldClick('frontend', 2)) // empty slot

      expect(attack).not.toHaveBeenCalled()
    })

    it('ignores opponent click when no attacker selected', () => {
      const attack = vi.fn()
      const { result } = renderAttackSelection({ attack })

      act(() => result.current.handleOpponentFieldClick('frontend', 0))
      expect(attack).not.toHaveBeenCalled()
    })

    it('ignores opponent click when opponentField is null', () => {
      const attack = vi.fn()
      const { result } = renderAttackSelection({ attack, opponentField: undefined })

      // Manually set selected (via internal state won't work, but the guard checks opponentField)
      act(() => result.current.handleMyFieldClick('frontend', 0))
      act(() => result.current.handleOpponentFieldClick('frontend', 0))
      expect(attack).not.toHaveBeenCalled()
    })
  })

  // --------------------------------------------------------
  // clearAttackSelection
  // --------------------------------------------------------
  describe('clearAttackSelection', () => {
    it('clears attacker and targets', () => {
      const { result } = renderAttackSelection()

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')

      act(() => result.current.clearAttackSelection())
      expect(result.current.selectedAttackerId).toBeNull()
      expect(result.current.attackTargetIds.size).toBe(0)
    })

    it('is safe to call when nothing is selected', () => {
      const { result } = renderAttackSelection()
      act(() => result.current.clearAttackSelection())
      expect(result.current.selectedAttackerId).toBeNull()
    })
  })

  // --------------------------------------------------------
  // Auto-reset on phase/turn change
  // --------------------------------------------------------
  describe('auto-reset on phase/turn/isMyTurn change', () => {
    it('resets selection when phase changes', () => {
      const { result, rerender } = renderHook(
        ({ phase }) =>
          useAttackSelection({ ...defaultOptions, currentPhase: phase }),
        { initialProps: { phase: 'battle' as string | null } },
      )

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')

      rerender({ phase: 'end' })
      expect(result.current.selectedAttackerId).toBeNull()
    })

    it('resets selection when turn changes', () => {
      const { result, rerender } = renderHook(
        ({ turn }) =>
          useAttackSelection({ ...defaultOptions, currentTurn: turn }),
        { initialProps: { turn: 3 } },
      )

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')

      rerender({ turn: 4 })
      expect(result.current.selectedAttackerId).toBeNull()
    })

    it('resets selection when isMyTurn changes', () => {
      const { result, rerender } = renderHook(
        ({ isMyTurn }) =>
          useAttackSelection({ ...defaultOptions, isMyTurn }),
        { initialProps: { isMyTurn: true } },
      )

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')

      rerender({ isMyTurn: false })
      expect(result.current.selectedAttackerId).toBeNull()
    })
  })

  // --------------------------------------------------------
  // Unknown zone handling
  // --------------------------------------------------------
  it('handles unknown zone name gracefully (returns empty slots)', () => {
    const { result } = renderAttackSelection()
    act(() => result.current.handleMyFieldClick('unknown_zone', 0))
    expect(result.current.selectedAttackerId).toBeNull()
  })
})
