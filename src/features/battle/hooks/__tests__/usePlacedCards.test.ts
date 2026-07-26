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
    frontend: [],
    backend: [],
    support: [],
  }
}

describe('新規配置カードの検出', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('field が null のとき、空集合を返す', () => {
    const { result } = renderHook(() => usePlacedCards(null))
    expect(result.current.size).toBe(0)
  })

  it('field が空のとき、空集合を返す', () => {
    const { result } = renderHook(() => usePlacedCards(emptyField()))
    expect(result.current.size).toBe(0)
  })

  it.each<{ slot: string; field2: Field; id: string }>([
    {
      slot: 'frontend',
      field2: { ...emptyField(), frontend: [makeResource('res-1')] },
      id: 'res-1',
    },
    {
      slot: 'backend',
      field2: { ...emptyField(), backend: [makeResource('be-1')] },
      id: 'be-1',
    },
    {
      slot: 'support',
      field2: { ...emptyField(), support: [{ instanceID: 'sup-1', cardID: 'TEST-0300', artNo: 0, faceUp: false, deployOrder: 1, effectUsedThisTurn: false, deployingTurnsLeft: 0, effectUsedThisGame: false }] },
      id: 'sup-1',
    },
  ])('$slot に新規カードが 1 枚置かれたとき、その ID を検出し size が 1 になる', ({ field2, id }) => {
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: emptyField() as Field } },
    )

    expect(result.current.size).toBe(0)

    rerender({ field: field2 })

    expect(result.current.has(id)).toBe(true)
    expect(result.current.size).toBe(1)
  })

  it('既存カードは新規配置として検出せず、タイマー経過後に同じ field を再 render しても size が 0 のままになる', () => {
    const fieldWithCard: Field = {
      ...emptyField(),
      frontend: [makeResource('res-1')],
    }
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: fieldWithCard } },
    )

    // trackedIds は空で始まるため、マウント時点で既にある res-1 も初回 render では新規として検出される
    expect(result.current.has('res-1')).toBe(true)

    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(result.current.size).toBe(0)

    // 同じ field を再 render しても、既に追跡済みの res-1 は新規扱いにならない
    rerender({ field: fieldWithCard })
    expect(result.current.size).toBe(0)
  })

  it('duration 経過後に検出集合がクリアされ size が 0 になる', () => {
    const field1 = emptyField()
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field, 400),
      { initialProps: { field: field1 as Field } },
    )

    const field2: Field = {
      ...emptyField(),
      frontend: [makeResource('res-1')],
    }
    rerender({ field: field2 })
    expect(result.current.has('res-1')).toBe(true)

    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(result.current.size).toBe(0)
  })

  it('複数の新規カードが同時に置かれたとき、すべて検出し size が 2 になる', () => {
    const field1 = emptyField()
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: field1 as Field } },
    )

    const field2: Field = {
      frontend: [makeResource('fe-1')],
      backend: [makeResource('be-1')],
      support: [],
    }
    rerender({ field: field2 })

    expect(result.current.has('fe-1')).toBe(true)
    expect(result.current.has('be-1')).toBe(true)
    expect(result.current.size).toBe(2)
  })

  it('null 混在の盤面 ([既存, null, null]) に新カードが置かれると、そのカードだけが新規配置として検出される', () => {
    const field1: Field = { ...emptyField(), frontend: [makeResource('res-1'), null, null] }
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: field1 } },
    )

    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(result.current.size).toBe(0)

    const field2: Field = { ...emptyField(), frontend: [makeResource('res-1'), makeResource('res-2'), null] }
    rerender({ field: field2 })

    expect(result.current.size).toBe(1)
    expect(result.current.has('res-2')).toBe(true)
  })

  it('OpponentField でも新規カードを検出し size が 2 になる (HiddenDeployedSupport)', () => {
    const oppField1: OpponentField = {
      frontend: [],
      backend: [],
      support: [],
    }
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: oppField1 as OpponentField } },
    )

    const oppField2: OpponentField = {
      frontend: [makeResource('opp-fe-1')],
      backend: [],
      support: [{ instanceID: 'opp-sup-1', cardID: 'TEST-0300', artNo: 0, faceDown: true, peeked: false }],
    }
    rerender({ field: oppField2 })

    expect(result.current.has('opp-fe-1')).toBe(true)
    expect(result.current.has('opp-sup-1')).toBe(true)
    expect(result.current.size).toBe(2)
  })
})
