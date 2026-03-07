import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useGameStore } from '@/stores/gameStore'
import { useAvailableActions } from '../useAvailableActions'
import { mockStates } from '@/test/mocks/mockGameState'
import type { AvailableAction, ClientGameState, TurnControls } from '@/types/game'

/** Helper: set game state with available_actions inside my */
function setStateWithActions(base: ClientGameState, actions: AvailableAction[]) {
  const state = { ...base, my: { ...base.my, available_actions: actions } }
  useGameStore.getState().updateGameState(state)
}

/** Helper: set turn controls */
function setTurnControls(tc: TurnControls) {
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

  it('returns empty actions when game state has no available_actions', () => {
    useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
    const { result } = renderHook(() => useAvailableActions())
    expect(result.current.actions).toEqual([])
  })

  describe('canAttackWith', () => {
    it('returns valid targets for an attacker', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [
        { type: 'attack', source_instance_id: 'f0', valid_targets: ['of0', 'of1'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('f0')).toEqual(['of0', 'of1'])
    })

    it('returns empty array for non-attacker', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [
        { type: 'attack', source_instance_id: 'f0', valid_targets: ['of0'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('b0')).toEqual([])
    })
  })

  describe('canPlayCard', () => {
    it('returns zones and targets for a playable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', hand_instance_id: 'h1', card_id: 101, valid_zones: ['frontend_0', 'backend_0'], cost: 500 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      const playInfo = result.current.canPlayCard('h1')
      expect(playInfo).not.toBeNull()
      expect(playInfo!.zones).toEqual(['frontend_0', 'backend_0'])
    })

    it('returns null for a non-playable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', hand_instance_id: 'h1', card_id: 101, valid_zones: ['frontend_0'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canPlayCard('h99')).toBeNull()
    })

    it('returns exact zone_index format from server for slot matching', () => {
      // Server sends "zone_index" format (e.g. frontend_0, backend_1, support_2).
      // BattleFieldPage.tsx relies on this format to match slots.
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', hand_instance_id: 'h1', card_id: 101, valid_zones: ['frontend_0', 'frontend_2', 'backend_1'], cost: 500 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      const playInfo = result.current.canPlayCard('h1')
      expect(playInfo).not.toBeNull()
      expect(playInfo!.zones).toEqual(['frontend_0', 'frontend_2', 'backend_1'])
      // Each entry must contain an underscore followed by a slot index
      for (const z of playInfo!.zones) {
        expect(z).toMatch(/^(frontend|backend|support)_\d+$/)
      }
    })
  })

  describe('canEndPhase (from turnControls)', () => {
    it('returns true when turn_controls.can_end_phase is true', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
      setTurnControls({ can_end_phase: true, discard_required: 0 })

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(true)
    })

    it('returns false when no turn controls set', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(false)
    })

    it('returns false when turn_controls.can_end_phase is false', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
      setTurnControls({ can_end_phase: false, discard_required: 0 })

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(false)
    })
  })

  describe('canScaleUp', () => {
    it('returns all scale up options for a scaleable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'scale_up', source_instance_id: 'f0', cost: 300, target_rank: 'medium', instance_family: 'M' },
        { type: 'scale_up', source_instance_id: 'f0', cost: 300, target_rank: 'medium', instance_family: 'C' },
        { type: 'scale_up', source_instance_id: 'f0', cost: 300, target_rank: 'large', instance_family: 'M' },
      ])

      const { result } = renderHook(() => useAvailableActions())
      const scaleInfo = result.current.canScaleUp('f0')
      expect(scaleInfo).toEqual([
        { cost: 300, targetRank: 'medium', instanceFamily: 'M' },
        { cost: 300, targetRank: 'medium', instanceFamily: 'C' },
        { cost: 300, targetRank: 'large', instanceFamily: 'M' },
      ])
    })

    it('returns null for a non-scaleable card', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canScaleUp('f0')).toBeNull()
    })
  })

  describe('isActionable', () => {
    it('returns true for a card with available action (hand)', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [
        { type: 'play_card', hand_instance_id: 'h1', card_id: 101 },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('h1')).toBe(true)
    })

    it('returns true for a card with available action (field)', () => {
      setStateWithActions(mockStates.battlePhaseMyTurn(), [
        { type: 'attack', source_instance_id: 'f0', valid_targets: ['of0'] },
      ])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('f0')).toBe(true)
    })

    it('returns false for a card without available action', () => {
      setStateWithActions(mockStates.mainPhaseMyTurn(), [])

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('f99')).toBe(false)
    })
  })

  describe('discardRequired (from turnControls)', () => {
    it('returns required count from turn_controls', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())
      setTurnControls({ can_end_phase: false, discard_required: 2 })

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.discardRequired).toBe(2)
    })

    it('returns 0 when no turn controls', () => {
      useGameStore.getState().updateGameState(mockStates.mainPhaseMyTurn())

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.discardRequired).toBe(0)
    })
  })
})
