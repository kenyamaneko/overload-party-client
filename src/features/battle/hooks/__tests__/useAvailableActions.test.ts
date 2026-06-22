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

describe('useAvailableActions', () => {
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

  it('returns empty actions when no game state', () => {
    const { result } = renderHook(() => useAvailableActions())
    expect(result.current.actions).toEqual([])
    expect(result.current.canEndPhase).toBe(false)
  })

  // --------------------------------------------------------
  // canPlayCard
  // --------------------------------------------------------
  describe('canPlayCard', () => {
    it('returns zones, targets, and choiceOptions for a playable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', handInstanceID: 'h1', cardID: 'SH-0101', validZones: ['frontend_0', 'backend_0'], validTargets: ['f0'], choiceOptions: ['optA'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      const info = result.current.canPlayCard('h1')
      expect(info).toEqual({ zones: ['frontend_0', 'backend_0'], targets: ['f0'], choiceOptions: ['optA'] })
    })

    it('returns null for a non-playable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canPlayCard('h99')).toBeNull()
    })
  })

  // --------------------------------------------------------
  // canAttackWith
  // --------------------------------------------------------
  describe('canAttackWith', () => {
    it('returns valid targets for an attacker', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [
        { type: 'attack', sourceInstanceID: 'f0', validTargets: ['of0', 'of1'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('f0')).toEqual(['of0', 'of1'])
    })

    it('returns empty array for non-attacker', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('f0')).toEqual([])
    })
  })

  // --------------------------------------------------------
  // canScaleUp
  // --------------------------------------------------------
  describe('canScaleUp', () => {
    it('returns options with needsFamily for a scaleable card', () => {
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

    it('returns null for a non-scaleable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canScaleUp('f0')).toBeNull()
    })
  })

  // --------------------------------------------------------
  // canUseIgnition
  // --------------------------------------------------------
  describe('canUseIgnition', () => {
    it('returns targets, targetType, and requiredCount', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'use_ignition', sourceInstanceID: 's0', validTargets: ['f0', 'f1'], effectTargetType: 'choice', requiredCount: 1 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      const info = result.current.canUseIgnition('s0')
      expect(info).toEqual({ targets: ['f0', 'f1'], targetType: 'choice', requiredCount: 1 })
    })

    it('returns null for non-effect card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canUseIgnition('s99')).toBeNull()
    })
  })

  // --------------------------------------------------------
  // canMonetize
  // --------------------------------------------------------
  describe('canMonetize', () => {
    it('returns remaining capacity for a monetizable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'monetize', sourceInstanceID: 'b0', remainingCapacity: 500 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canMonetize('b0')).toBe(500)
    })

    it('returns correct capacity when multiple monetizable cards exist', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'monetize', sourceInstanceID: 'b0', remainingCapacity: 300 },
        { type: 'monetize', sourceInstanceID: 'b1', remainingCapacity: 700 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canMonetize('b0')).toBe(300)
      expect(result.current.canMonetize('b1')).toBe(700)
    })

    it('returns 0 for a non-monetizable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canMonetize('b0')).toBe(0)
    })
  })

  // --------------------------------------------------------
  // isActionable
  // --------------------------------------------------------
  describe('isActionable', () => {
    it('returns true for handInstanceID match', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', handInstanceID: 'h1', cardID: 'SH-0101' },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('h1')).toBe(true)
    })

    it('returns true for sourceInstanceID match', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [
        { type: 'attack', sourceInstanceID: 'f0', validTargets: ['of0'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('f0')).toBe(true)
    })

    it('returns false when no matching action', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('f99')).toBe(false)
    })
  })

  // --------------------------------------------------------
  // turnControls
  // --------------------------------------------------------
  describe('turnControls', () => {
    it('canEndPhase reflects turn_controls', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
      setTurnControls({ canEndPhase: true, discardRequired: 0 })

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(true)
    })

    it('discardRequired reflects turn_controls', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
      setTurnControls({ canEndPhase: false, discardRequired: 2 })

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.discardRequired).toBe(2)
    })

    it('defaults to false/0 when no turn controls', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(false)
      expect(result.current.discardRequired).toBe(0)
    })
  })
})
