import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useGameStore } from '@/stores/gameStore'
import { useAvailableActions } from '../useAvailableActions'
import { mockStates } from '@/test/mocks/mockGameState'
import type { AvailableAction, ClientGameState, TurnControlsMessage } from '@/types/game'

/** Helper: set game state with availableActions inside myView */
function setStateWithActions(base: ClientGameState, actions: AvailableAction[]) {
  const state = { ...base, myView: { ...base.myView, availableActions: actions } } as ClientGameState
  useGameStore.getState().updateGameState(state)
}

/** Helper: set turn controls */
function setTurnControls(tc: TurnControlsMessage) {
  useGameStore.getState().setTurnControls(tc)
}

describe('実行可能アクションの算出', () => {
  beforeEach(() => {
    useGameStore.setState({
      currentGameId: null,
      gameState: null,
      turnControls: null,
      gameOver: null,
      lastRejection: null,
      isInQueue: false,
      actionQueue: [],
      pendingFinalState: null,
    })
  })

  it('gameState が無いとき、actions は空配列・canEndPhase は false になる', () => {
    const { result } = renderHook(() => useAvailableActions())
    expect(result.current.actions).toEqual([])
    expect(result.current.canEndPhase).toBe(false)
  })

  describe('canPlayCard', () => {
    it('該当する play_card アクションがあるとき、zones・targets・choiceOptions を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', handInstanceID: 'h1', cardID: 'SH-0101', validZones: ['frontend_0', 'backend_0'], validTargets: ['f0'], choiceOptions: ['optA'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      const info = result.current.canPlayCard('h1')
      expect(info).toEqual({ zones: ['frontend_0', 'backend_0'], targets: ['f0'], choiceOptions: ['optA'] })
    })

    it('該当する play_card アクションが無いとき、null を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canPlayCard('h99')).toBeNull()
    })

    it('配置許可に配置先・対象の指定が無いとき、空の配置先・空の対象・選択肢なしが返る', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', handInstanceID: 'h1', cardID: 'SH-0101' },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canPlayCard('h1')).toEqual({ zones: [], targets: [], choiceOptions: undefined })
    })
  })

  describe('canAttackWith', () => {
    it('該当する attack アクションがあるとき、validTargets を返す', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [
        { type: 'attack', sourceInstanceID: 'f0', validTargets: ['of0', 'of1'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('f0')).toEqual(['of0', 'of1'])
    })

    it('該当する attack アクションが無いとき、空配列を返す', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('f0')).toEqual([])
    })

    it('攻撃許可に対象の指定が無いとき、攻撃対象は空になる', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [
        { type: 'attack', sourceInstanceID: 'f0' },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('f0')).toEqual([])
    })
  })

  describe('canScaleUp', () => {
    it('該当する scale_up アクションが複数あるとき、targetRank・instanceFamily・needsFamily の一覧を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'scale_up', sourceInstanceID: 'f0', targetRank: 'medium', instanceFamily: 'M', needsFamily: true },
        { type: 'scale_up', sourceInstanceID: 'f0', targetRank: 'medium', instanceFamily: 'C', needsFamily: true },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canScaleUp('f0')).toEqual([
        { targetRank: 'medium', instanceFamily: 'M', needsFamily: true },
        { targetRank: 'medium', instanceFamily: 'C', needsFamily: true },
      ])
    })

    it('該当する scale_up アクションが無いとき、null を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canScaleUp('f0')).toBeNull()
    })
  })

  describe('canUseIgnition', () => {
    it('該当する use_ignition アクションがあるとき、targets・targetType・requiredCount を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'use_ignition', sourceInstanceID: 's0', validTargets: ['f0', 'f1'], effectTargetType: 'choice', requiredCount: 1 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      const info = result.current.canUseIgnition('s0')
      expect(info).toEqual({ targets: ['f0', 'f1'], targetType: 'choice', requiredCount: 1 })
    })

    it('該当する use_ignition アクションが無いとき、null を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canUseIgnition('s99')).toBeNull()
    })

    it('効果発動許可に対象の指定が無いとき、対象は空になる', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'use_ignition', sourceInstanceID: 's0' },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canUseIgnition('s0')?.targets).toEqual([])
    })
  })

  describe('canMonetize', () => {
    it('該当する monetize アクションが 1 件あるとき、その remainingCapacity を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'monetize', sourceInstanceID: 'b0', remainingCapacity: 500 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canMonetize('b0')).toBe(500)
    })

    it('monetize アクションが複数あるとき、sourceInstanceID ごとに対応する remainingCapacity を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'monetize', sourceInstanceID: 'b0', remainingCapacity: 300 },
        { type: 'monetize', sourceInstanceID: 'b1', remainingCapacity: 700 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canMonetize('b0')).toBe(300)
      expect(result.current.canMonetize('b1')).toBe(700)
    })

    it('該当する monetize アクションが無いとき、0 を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canMonetize('b0')).toBe(0)
    })

    it('収益化許可に残容量の指定が無いとき、残容量は 0 になる', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'monetize', sourceInstanceID: 'b0' },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canMonetize('b0')).toBe(0)
    })
  })

  describe('isActionable', () => {
    it('handInstanceID が一致するアクションがあるとき、true を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', handInstanceID: 'h1', cardID: 'SH-0101' },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('h1')).toBe(true)
    })

    it('sourceInstanceID が一致するアクションがあるとき、true を返す', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [
        { type: 'attack', sourceInstanceID: 'f0', validTargets: ['of0'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('f0')).toBe(true)
    })

    it('一致するアクションが無いとき、false を返す', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('f99')).toBe(false)
    })
  })

  describe('turnControls', () => {
    it('turn_controls の canEndPhase が true のとき、canEndPhase は true になる', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
      setTurnControls({ canEndPhase: true, discardRequired: 0 })

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(true)
    })

    it('turn_controls の discardRequired が 2 のとき、discardRequired は 2 になる', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
      setTurnControls({ canEndPhase: false, discardRequired: 2 })

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.discardRequired).toBe(2)
    })

    it('turn_controls が無いとき、canEndPhase は false・discardRequired は 0 になる', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(false)
      expect(result.current.discardRequired).toBe(0)
    })
  })
})
