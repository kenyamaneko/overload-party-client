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

  it('フィールドが無いとき、新規配置カードは検出されない', () => {
    const { result } = renderHook(() => usePlacedCards(null))
    expect(result.current.size).toBe(0)
  })

  it('フィールドが空のとき、新規配置カードは検出されない', () => {
    const { result } = renderHook(() => usePlacedCards(emptyField()))
    expect(result.current.size).toBe(0)
  })

  it.each<[string, Field, string]>([
    [
      'frontend',
      { ...emptyField(), frontend: [makeResource('res-1')] },
      'res-1',
    ],
    [
      'backend',
      { ...emptyField(), backend: [makeResource('be-1')] },
      'be-1',
    ],
    [
      'support',
      { ...emptyField(), support: [{ instanceID: 'sup-1', cardID: 'TEST-0300', artNo: 0, faceUp: false, deployOrder: 1, effectUsedThisTurn: false, deployingTurnsLeft: 0, effectUsedThisGame: false }] },
      'sup-1',
    ],
  ])('%s に新規カードが 1 枚置かれたとき、そのカードを検出し 1 枚になる', (_slot, field2, id) => {
    const { result, rerender } = renderHook(
      ({ field }) => usePlacedCards(field),
      { initialProps: { field: emptyField() as Field } },
    )

    expect(result.current.size).toBe(0)

    rerender({ field: field2 })

    expect(result.current.has(id)).toBe(true)
    expect(result.current.size).toBe(1)
  })

  it('既存カードは、表示時間の経過後に同じフィールドを再度渡しても新規配置として検出されない', () => {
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

  it('指定した表示時間が経過すると、検出が解除され 0 枚になる', () => {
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

  it('複数の新規カードが同時に置かれたとき、すべて検出し 2 枚になる', () => {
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

  it('既存カードと未配置のスロットが混在する盤面に新カードが置かれると、そのカードだけが新規配置として検出される', () => {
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

  it('相手フィールドでも新規カードを検出し 2 枚になる', () => {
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
