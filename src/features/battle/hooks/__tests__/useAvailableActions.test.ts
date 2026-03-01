import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useGameStore } from '@/stores/gameStore'
import { useAvailableActions } from '../useAvailableActions'
import { mockStates } from '@/test/mocks/mockGameState'
import type { AvailableAction } from '@/types/game'

describe('useAvailableActions', () => {
  beforeEach(() => {
    useGameStore.setState({
      currentGameId: null,
      gameState: null,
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
      const actions: AvailableAction[] = [
        { type: 'attack', source_instance_id: 'f0', valid_targets: ['of0', 'of1'] },
        { type: 'end_phase' },
      ]
      const state = { ...mockStates.battlePhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('f0')).toEqual(['of0', 'of1'])
    })

    it('returns empty array for non-attacker', () => {
      const actions: AvailableAction[] = [
        { type: 'attack', source_instance_id: 'f0', valid_targets: ['of0'] },
      ]
      const state = { ...mockStates.battlePhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canAttackWith('b0')).toEqual([])
    })
  })

  describe('canPlayCard', () => {
    it('returns zones and targets for a playable card', () => {
      const actions: AvailableAction[] = [
        { type: 'play_card', hand_instance_id: 'h1', card_id: 101, valid_zones: ['frontend', 'backend'], cost: 500 },
      ]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      const playInfo = result.current.canPlayCard('h1')
      expect(playInfo).not.toBeNull()
      expect(playInfo!.zones).toEqual(['frontend', 'backend'])
    })

    it('returns null for a non-playable card', () => {
      const actions: AvailableAction[] = [
        { type: 'play_card', hand_instance_id: 'h1', card_id: 101, valid_zones: ['frontend'] },
      ]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canPlayCard('h99')).toBeNull()
    })
  })

  describe('canEndPhase', () => {
    it('returns true when end_phase action is available', () => {
      const actions: AvailableAction[] = [{ type: 'end_phase' }]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(true)
    })

    it('returns false when end_phase is not available', () => {
      const actions: AvailableAction[] = [
        { type: 'play_card', hand_instance_id: 'h1', card_id: 101 },
      ]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canEndPhase).toBe(false)
    })
  })

  describe('canScaleUp', () => {
    it('returns scale up info for a scaleable card', () => {
      const actions: AvailableAction[] = [
        { type: 'scale_up', source_instance_id: 'f0', cost: 300, target_rank: 'medium', needs_family: true },
      ]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      const scaleInfo = result.current.canScaleUp('f0')
      expect(scaleInfo).toEqual({ cost: 300, targetRank: 'medium', needsFamily: true })
    })

    it('returns null for a non-scaleable card', () => {
      const actions: AvailableAction[] = [{ type: 'end_phase' }]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.canScaleUp('f0')).toBeNull()
    })
  })

  describe('isActionable', () => {
    it('returns true for a card with available action (hand)', () => {
      const actions: AvailableAction[] = [
        { type: 'play_card', hand_instance_id: 'h1', card_id: 101 },
      ]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('h1')).toBe(true)
    })

    it('returns true for a card with available action (field)', () => {
      const actions: AvailableAction[] = [
        { type: 'attack', source_instance_id: 'f0', valid_targets: ['of0'] },
      ]
      const state = { ...mockStates.battlePhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('f0')).toBe(true)
    })

    it('returns false for a card without available action', () => {
      const actions: AvailableAction[] = [{ type: 'end_phase' }]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.isActionable('f99')).toBe(false)
    })
  })

  describe('discardRequired', () => {
    it('returns required count when discard_hand action exists', () => {
      const actions: AvailableAction[] = [
        { type: 'discard_hand', required_count: 2 },
      ]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.discardRequired).toBe(2)
    })

    it('returns 0 when no discard_hand action', () => {
      const actions: AvailableAction[] = [{ type: 'end_phase' }]
      const state = { ...mockStates.mainPhaseMyTurn(), available_actions: actions }
      useGameStore.getState().updateGameState(state)

      const { result } = renderHook(() => useAvailableActions())
      expect(result.current.discardRequired).toBe(0)
    })
  })
})
