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
  it('does not send any action when currentGameId is null', () => {
    useGameStore.setState({ currentGameId: null })
    const { result } = renderHook(() => useBattleActions())

    result.current.playCard('h1', { zone: 'frontend', index: 0 })
    result.current.attack('f0', 'of0')
    result.current.scaleUp('f0', 'medium')
    result.current.activateEffect('s0')
    result.current.endPhase()

    expect(mockSendGameAction).not.toHaveBeenCalled()
  })

  // --------------------------------------------------------
  // Payload shape: one test per action type
  // --------------------------------------------------------
  it('playCard sends correct payload', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.playCard('h1', { zone: 'frontend', index: 0 }, 'f0', { option: 'optA' })

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'play_card',
      { cardInstanceId: 'h1', position: { zone: 'frontend', index: 0 }, targetInstanceId: 'f0', choiceData: { option: 'optA' } },
    )
  })

  it('attack sends correct payload', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.attack('f0', 'of0')

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'attack',
      { attackerInstanceId: 'f0', targetInstanceId: 'of0' },
    )
  })

  it('scaleUp sends correct payload', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.scaleUp('f0', 'medium', 'C')

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'scale_up',
      { componentInstanceId: 'f0', targetRank: 'medium', instanceFamily: 'C' },
    )
  })

  it('distributeYield sends correct payload', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.distributeYield([
      { componentInstanceId: 'b0', amount: 200 },
      { componentInstanceId: 'b1', amount: 300 },
    ])

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'monetize',
      { distributions: [{ componentInstanceId: 'b0', amount: 200 }, { componentInstanceId: 'b1', amount: 300 }] },
    )
  })

  it('discardHand sends correct payload', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.discardHand(['h7', 'h8'])

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'discard_hand',
      { cardInstanceIds: ['h7', 'h8'] },
    )
  })

  it('activateEffect sends correct payload with multiple targets', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.activateEffect('s0', ['of0', 'of1'])

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'use_effect',
      { instanceId: 's0', targetInstanceIds: ['of0', 'of1'] },
    )
  })

  it('setReactive sends correct payload', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.setReactive('s1')

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'set_reactive',
      { instanceId: 's1' },
    )
  })

  it('migrate sends correct payload', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.migrate('f0', 'f1')

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'migrate',
      { sourceInstanceId: 'f0', targetInstanceId: 'f1' },
    )
  })

  it('endPhase sends correct payload', () => {
    const { result } = renderHook(() => useBattleActions())
    result.current.endPhase()

    expect(mockSendGameAction).toHaveBeenCalledWith(
      GAME_ID,
      'end_phase',
      {},
    )
  })

  // --------------------------------------------------------
  // gameId reactivity
  // --------------------------------------------------------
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
