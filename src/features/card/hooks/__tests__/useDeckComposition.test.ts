import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { Product } from '@kenyamaneko/overload-party-api-card'
import { useProductStore } from '@/stores/productStore'
import { useDeckComposition, type DeckCompositionInit } from '../useDeckComposition'

const routineA = {
  initiative_id: 'IN-TEST-R1', product_id: 'PD-TEST-A', kind: 'routine',
  name: 'Routine A', insight_cost: 100, effect_text: '', effect: {}, is_active: true,
} as const

const specialA = {
  initiative_id: 'IN-TEST-S1', product_id: 'PD-TEST-A', kind: 'special',
  name: 'Special A', insight_cost: 600, effect_text: '', effect: {}, is_active: true,
} as const

const inactiveRoutineA = {
  initiative_id: 'IN-TEST-R2', product_id: 'PD-TEST-A', kind: 'routine',
  name: 'Routine A (inactive)', insight_cost: 100, effect_text: '', effect: {}, is_active: false,
} as const

const productA: Product = {
  product_id: 'PD-TEST-A', faction: 'SHE', product_name: 'Product A', is_active: true,
  initiatives: [routineA, specialA, inactiveRoutineA],
}

const productB: Product = {
  product_id: 'PD-TEST-B', faction: 'Tenki', product_name: 'Product B', is_active: true,
  initiatives: [],
}

const emptyInit: DeckCompositionInit = { faction: null, productId: null, routineId: null, specialId: null }

describe('useDeckComposition', () => {
  beforeEach(() => {
    useProductStore.setState({ products: [productA, productB], isLoading: false })
  })

  it('should derive available products from the selected faction', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    act(() => result.current.setFaction('SHE'))
    expect(result.current.availableProducts).toEqual([productA])
  })

  it('should derive active routine and special initiatives from the selected product', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    act(() => result.current.setFaction('SHE'))
    act(() => result.current.setProduct('PD-TEST-A'))

    expect(result.current.availableRoutines).toEqual([routineA])
    expect(result.current.availableSpecials).toEqual([specialA])
  })

  it('should reset product, routine and special when the faction changes', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    act(() => result.current.setFaction('SHE'))
    act(() => result.current.setProduct('PD-TEST-A'))
    act(() => result.current.setRoutine('IN-TEST-R1'))
    act(() => result.current.setSpecial('IN-TEST-S1'))
    act(() => result.current.setFaction('Tenki'))

    expect(result.current.faction).toBe('Tenki')
    expect(result.current.productId).toBeNull()
    expect(result.current.routineId).toBeNull()
    expect(result.current.specialId).toBeNull()
  })

  it('should reset routine and special when the product changes', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    act(() => result.current.setFaction('SHE'))
    act(() => result.current.setProduct('PD-TEST-A'))
    act(() => result.current.setRoutine('IN-TEST-R1'))
    act(() => result.current.setSpecial('IN-TEST-S1'))
    act(() => result.current.setProduct('PD-TEST-A2'))

    expect(result.current.productId).toBe('PD-TEST-A2')
    expect(result.current.routineId).toBeNull()
    expect(result.current.specialId).toBeNull()
  })

  it('should lock the faction when the deck has cards', () => {
    const { result } = renderHook(() =>
      useDeckComposition({ faction: 'SHE', productId: null, routineId: null, specialId: null, hasCards: true }),
    )

    expect(result.current.isFactionLocked).toBe(true)
    act(() => result.current.setFaction('Tenki'))
    expect(result.current.faction).toBe('SHE')
  })

  it('should report composed only when faction, product, routine and special are all set', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    expect(result.current.isComposed).toBe(false)

    act(() => result.current.setFaction('SHE'))
    act(() => result.current.setProduct('PD-TEST-A'))
    act(() => result.current.setRoutine('IN-TEST-R1'))
    expect(result.current.isComposed).toBe(false)

    act(() => result.current.setSpecial('IN-TEST-S1'))
    expect(result.current.isComposed).toBe(true)
  })

  it('should restore values via reset', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    act(() =>
      result.current.reset({ faction: 'Tenki', productId: 'PD-TEST-B', routineId: 'IN-X', specialId: 'IN-Y' }),
    )

    expect(result.current.faction).toBe('Tenki')
    expect(result.current.productId).toBe('PD-TEST-B')
    expect(result.current.routineId).toBe('IN-X')
    expect(result.current.specialId).toBe('IN-Y')
  })
})
