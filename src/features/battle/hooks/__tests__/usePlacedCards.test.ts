import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { act } from 'react'
import { usePlacedCards } from '../usePlacedCards'
import type { Field, OpponentField } from '@/types/game'

function makeResource(instanceID: string) {
  return {
    instanceID,
    cardID: 'TEST-0100',
    artNo: 0,
    rank: 'small' as const,
    instanceFamily: '' as const,
    currentAV: 500,
    maxAV: 500,
    currentTP: 0,
    maxTP: 0,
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
  }
}

function emptyField(): Field {
  return {
    frontend: [null, null, null],
    backend: [null, null, null],
    support: [null, null, null],
  }
}

describe('usePlacedCards', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns empty set for null field', () => {
    const { result } = renderHook(() => usePlacedCards(null))
    expect(result.current.size).toBe(0)
  })

  it('returns empty set for empty field', () => {
    const { result } = renderHook(() => usePlacedCards(emptyField()))
    expect(result.current.size).toBe(0)
  })

  it('detects a newly placed card in frontend', () => {
    const field1 = emptyField()
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: field1 as Field } },
    )

    // Initially empty
    expect(result.current.size).toBe(0)

    // Place a card in frontend slot 0
    const field2: Field = {
      ...emptyField(),
      frontend: [makeResource('res-1'), null, null],
    }
    rerender({ field: field2 })

    expect(result.current.has('res-1')).toBe(true)
    expect(result.current.size).toBe(1)
  })

  it('detects a newly placed card in backend', () => {
    const field1 = emptyField()
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: field1 as Field } },
    )

    const field2: Field = {
      ...emptyField(),
      backend: [null, makeResource('be-1'), null],
    }
    rerender({ field: field2 })

    expect(result.current.has('be-1')).toBe(true)
  })

  it('detects a newly placed support card', () => {
    const field1 = emptyField()
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: field1 as Field } },
    )

    const field2: Field = {
      ...emptyField(),
      support: [{ instanceID: 'sup-1', cardID: 'TEST-0300', artNo: 0, faceUp: false, deployOrder: 1, effectUsedThisTurn: false, deployingTurnsLeft: 0, effectUsedThisGame: false }, null, null],
    }
    rerender({ field: field2 })

    expect(result.current.has('sup-1')).toBe(true)
  })

  it('does not flag existing cards as newly placed', () => {
    const fieldWithCard: Field = {
      ...emptyField(),
      frontend: [makeResource('res-1'), null, null],
    }
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: fieldWithCard } },
    )

    // First render: res-1 appears as new
    expect(result.current.has('res-1')).toBe(true)

    // Clear via timer
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(result.current.size).toBe(0)

    // Rerender with same card - should not be flagged as new
    rerender({ field: fieldWithCard })
    expect(result.current.size).toBe(0)
  })

  it('clears placed IDs after duration', () => {
    const field1 = emptyField()
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field, 400),
      { initialProps: { field: field1 as Field } },
    )

    const field2: Field = {
      ...emptyField(),
      frontend: [makeResource('res-1'), null, null],
    }
    rerender({ field: field2 })
    expect(result.current.has('res-1')).toBe(true)

    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(result.current.size).toBe(0)
  })

  it('detects multiple new cards at once', () => {
    const field1 = emptyField()
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: field1 as Field } },
    )

    const field2: Field = {
      frontend: [makeResource('fe-1'), null, null],
      backend: [makeResource('be-1'), null, null],
      support: [null, null, null],
    }
    rerender({ field: field2 })

    expect(result.current.has('fe-1')).toBe(true)
    expect(result.current.has('be-1')).toBe(true)
    expect(result.current.size).toBe(2)
  })

  it('works with opponent field (HiddenDeployedSupport)', () => {
    const oppField1: OpponentField = {
      frontend: [null, null, null],
      backend: [null, null, null],
      support: [null, null, null],
    }
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: oppField1 as OpponentField } },
    )

    const oppField2: OpponentField = {
      frontend: [makeResource('opp-fe-1'), null, null],
      backend: [null, null, null],
      support: [{ instanceID: 'opp-sup-1', cardID: 'TEST-0300', artNo: 0, faceDown: true, peeked: false }, null, null],
    }
    rerender({ field: oppField2 })

    expect(result.current.has('opp-fe-1')).toBe(true)
    expect(result.current.has('opp-sup-1')).toBe(true)
    expect(result.current.size).toBe(2)
  })
})
