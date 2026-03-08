import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useGameStore } from '@/stores/gameStore'

// Mock wsClient
const mockSendGameAction = vi.fn()
vi.mock('@/lib/ws', () => ({
  wsClient: {
    sendGameAction: (...args: unknown[]) => mockSendGameAction(...args),
  },
}))

import { useBattleActions } from '../useBattleActions'

describe('useBattleActions', () => {
  const GAME_ID = 'game-001'

  beforeEach(() => {
    vi.clearAllMocks()
    useGameStore.setState({ currentGameId: GAME_ID })
  })

  // --------------------------------------------------------
  // Guard: no-op when gameId is null
  // --------------------------------------------------------
  describe('guard: no currentGameId', () => {
    it('does not send any action when currentGameId is null', () => {
      useGameStore.setState({ currentGameId: null })
      const { result } = renderHook(() => useBattleActions())

      result.current.playCard('h1', { zone: 'frontend', index: 0 })
      result.current.attack('f0', 'of0')
      result.current.scaleUp('f0', 'medium')
      result.current.distributeYield([{ componentInstanceId: 'b0', amount: 100 }])
      result.current.discardHand(['h1'])
      result.current.activateEffect('s0')
      result.current.setReactive('s0')
      result.current.migrate('f0', 'f1')
      result.current.endPhase()

      expect(mockSendGameAction).not.toHaveBeenCalled()
    })
  })

  // --------------------------------------------------------
  // playCard
  // --------------------------------------------------------
  describe('playCard', () => {
    it('sends play_card with position', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.playCard('h1', { zone: 'frontend', index: 0 })

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'play_card',
        { cardInstanceId: 'h1', position: { zone: 'frontend', index: 0 }, targetInstanceId: undefined, choiceData: undefined },
      )
    })

    it('sends play_card with targetInstanceId for attachment cards', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.playCard('h2', { zone: 'frontend', index: 1 }, 'f0')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'play_card',
        expect.objectContaining({ targetInstanceId: 'f0' }),
      )
    })

    it('sends play_card with choiceData for choice cards', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.playCard('h3', { zone: 'support', index: 0 }, undefined, { option: 'optionA' })

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'play_card',
        expect.objectContaining({ choiceData: { option: 'optionA' } }),
      )
    })

    it('sends play_card to each zone type', () => {
      const { result } = renderHook(() => useBattleActions())

      for (const zone of ['frontend', 'backend', 'support'] as const) {
        for (const index of [0, 1, 2]) {
          result.current.playCard('h1', { zone, index })
        }
      }
      // 3 zones × 3 slots = 9 calls
      expect(mockSendGameAction).toHaveBeenCalledTimes(9)
    })

    it('sends index boundary values (0 and 2)', () => {
      const { result } = renderHook(() => useBattleActions())

      result.current.playCard('h1', { zone: 'frontend', index: 0 })
      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID, 'play_card',
        expect.objectContaining({ position: { zone: 'frontend', index: 0 } }),
      )

      result.current.playCard('h1', { zone: 'frontend', index: 2 })
      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID, 'play_card',
        expect.objectContaining({ position: { zone: 'frontend', index: 2 } }),
      )
    })
  })

  // --------------------------------------------------------
  // attack
  // --------------------------------------------------------
  describe('attack', () => {
    it('sends attack with attacker and target instance IDs', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.attack('f0', 'of0')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'attack',
        { attackerInstanceId: 'f0', targetInstanceId: 'of0' },
      )
    })

    it('sends attack with different IDs correctly', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.attack('f2', 'ob1')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'attack',
        { attackerInstanceId: 'f2', targetInstanceId: 'ob1' },
      )
    })
  })

  // --------------------------------------------------------
  // scaleUp
  // --------------------------------------------------------
  describe('scaleUp', () => {
    it('sends scale_up with targetRank medium', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.scaleUp('f0', 'medium')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'scale_up',
        { componentInstanceId: 'f0', targetRank: 'medium', instanceFamily: undefined },
      )
    })

    it('sends scale_up with targetRank large', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.scaleUp('f0', 'large')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'scale_up',
        expect.objectContaining({ targetRank: 'large' }),
      )
    })

    it('sends scale_up with instanceFamily when provided', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.scaleUp('f0', 'medium', 'C')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'scale_up',
        { componentInstanceId: 'f0', targetRank: 'medium', instanceFamily: 'C' },
      )
    })

    it('sends scale_up with each instance family type', () => {
      const { result } = renderHook(() => useBattleActions())

      for (const family of ['M', 'C', 'R'] as const) {
        mockSendGameAction.mockClear()
        result.current.scaleUp('f0', 'medium', family)
        expect(mockSendGameAction).toHaveBeenCalledWith(
          GAME_ID,
          'scale_up',
          expect.objectContaining({ instanceFamily: family }),
        )
      }
    })
  })

  // --------------------------------------------------------
  // distributeYield
  // --------------------------------------------------------
  describe('distributeYield', () => {
    it('sends distribute_yield with single distribution', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.distributeYield([{ componentInstanceId: 'b0', amount: 100 }])

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'distribute_yield',
        { distributions: [{ componentInstanceId: 'b0', amount: 100 }] },
      )
    })

    it('sends distribute_yield with multiple distributions', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.distributeYield([
        { componentInstanceId: 'b0', amount: 200 },
        { componentInstanceId: 'b1', amount: 300 },
      ])

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'distribute_yield',
        {
          distributions: [
            { componentInstanceId: 'b0', amount: 200 },
            { componentInstanceId: 'b1', amount: 300 },
          ],
        },
      )
    })

    it('sends distribute_yield with empty distributions array', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.distributeYield([])

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'distribute_yield',
        { distributions: [] },
      )
    })

    it('sends distribute_yield with amount=0 (boundary)', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.distributeYield([{ componentInstanceId: 'b0', amount: 0 }])

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'distribute_yield',
        { distributions: [{ componentInstanceId: 'b0', amount: 0 }] },
      )
    })
  })

  // --------------------------------------------------------
  // discardHand
  // --------------------------------------------------------
  describe('discardHand', () => {
    it('sends discard_hand with single card', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.discardHand(['h1'])

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'discard_hand',
        { cardInstanceIds: ['h1'] },
      )
    })

    it('sends discard_hand with multiple cards (hand exceeds 6 by 2)', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.discardHand(['h7', 'h8'])

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'discard_hand',
        { cardInstanceIds: ['h7', 'h8'] },
      )
    })

    it('sends discard_hand with empty array (edge case)', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.discardHand([])

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'discard_hand',
        { cardInstanceIds: [] },
      )
    })
  })

  // --------------------------------------------------------
  // activateEffect
  // --------------------------------------------------------
  describe('activateEffect', () => {
    it('sends activate_effect without target (no-target effect)', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.activateEffect('s0')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'activate_effect',
        { instanceId: 's0', targetInstanceId: undefined },
      )
    })

    it('sends activate_effect with target (targeted effect)', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.activateEffect('s0', 'of0')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'activate_effect',
        { instanceId: 's0', targetInstanceId: 'of0' },
      )
    })
  })

  // --------------------------------------------------------
  // setReactive
  // --------------------------------------------------------
  describe('setReactive', () => {
    it('sends set_reactive with instanceId', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.setReactive('s1')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'set_reactive',
        { instanceId: 's1' },
      )
    })
  })

  // --------------------------------------------------------
  // migrate
  // --------------------------------------------------------
  describe('migrate', () => {
    it('sends migrate with source and target instance IDs', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.migrate('f0', 'f1')

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'migrate',
        { sourceInstanceId: 'f0', targetInstanceId: 'f1' },
      )
    })
  })

  // --------------------------------------------------------
  // endPhase
  // --------------------------------------------------------
  describe('endPhase', () => {
    it('sends end_phase with empty data', () => {
      const { result } = renderHook(() => useBattleActions())
      result.current.endPhase()

      expect(mockSendGameAction).toHaveBeenCalledWith(
        GAME_ID,
        'end_phase',
        {},
      )
    })
  })

  // --------------------------------------------------------
  // gameId reactivity
  // --------------------------------------------------------
  describe('gameId changes', () => {
    it('uses updated gameId after store change', () => {
      const { result, rerender } = renderHook(() => useBattleActions())

      result.current.endPhase()
      expect(mockSendGameAction).toHaveBeenCalledWith(GAME_ID, 'end_phase', {})

      useGameStore.setState({ currentGameId: 'game-002' })
      rerender()

      mockSendGameAction.mockClear()
      result.current.endPhase()
      expect(mockSendGameAction).toHaveBeenCalledWith('game-002', 'end_phase', {})
    })
  })
})
