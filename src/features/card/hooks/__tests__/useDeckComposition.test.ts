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

const productA: Product = {
  product_id: 'PD-TEST-A', faction: 'SHE', product_name: 'Product A', is_active: true,
  initiatives: [routineA, specialA],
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

  it('選択した陣営の product を導出する', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    act(() => result.current.setFaction('SHE'))
    expect(result.current.availableProducts).toEqual([productA])
  })

  it('選択した product の routine / special を区分ごとに導出する', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    act(() => result.current.setFaction('SHE'))
    act(() => result.current.setProduct('PD-TEST-A'))

    expect(result.current.availableRoutines).toEqual([routineA])
    expect(result.current.availableSpecials).toEqual([specialA])
  })

  it('陣営を変更すると product / routine / special をリセットする', () => {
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

  it('product を変更すると routine / special をリセットする', () => {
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

  it('カードがあるとき陣営をロックする', () => {
    const { result } = renderHook(() =>
      useDeckComposition({ faction: 'SHE', productId: null, routineId: null, specialId: null, hasCards: true }),
    )

    expect(result.current.isFactionLocked).toBe(true)
    act(() => result.current.setFaction('Tenki'))
    expect(result.current.faction).toBe('SHE')
  })

  it('陣営・product・routine・special が全て揃ったときのみ composed になる', () => {
    const { result } = renderHook(() => useDeckComposition({ ...emptyInit, hasCards: false }))

    expect(result.current.isComposed).toBe(false)

    act(() => result.current.setFaction('SHE'))
    act(() => result.current.setProduct('PD-TEST-A'))
    act(() => result.current.setRoutine('IN-TEST-R1'))
    expect(result.current.isComposed).toBe(false)

    act(() => result.current.setSpecial('IN-TEST-S1'))
    expect(result.current.isComposed).toBe(true)
  })

  it('reset で値を復元する', () => {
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
