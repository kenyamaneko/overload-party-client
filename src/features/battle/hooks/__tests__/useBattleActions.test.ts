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

describe('バトルアクションの送信', () => {
  const GAME_ID = 'game-001'

  beforeEach(() => {
    vi.clearAllMocks()
    useGameStore.setState({ currentGameId: GAME_ID })
  })

  it('対戦 ID が無いとき、どのアクションも送信しない', () => {
    useGameStore.setState({ currentGameId: null })
    const { result } = renderHook(() => useBattleActions())

    result.current.playCard('h1', { zone: 'frontend', index: 0 })
    result.current.attack('f0', 'of0')
    result.current.scaleUp('f0', 'medium')
    result.current.activateIgnition('s0')
    result.current.endPhase()

    expect(mockSendGameAction).not.toHaveBeenCalled()
  })

  it.each<{
    name: string
    type: string
    payload: unknown
    invoke: (api: ReturnType<typeof useBattleActions>) => void
  }>([
    {
      name: 'カードをプレイすると、カードプレイとして配置先・対象・選択内容が送信される',
      type: 'play_card',
      payload: { cardInstanceId: 'h1', position: { zone: 'frontend', index: 0 }, targetInstanceId: 'f0', choiceData: { option: 'optA' } },
      invoke: (api) => api.playCard('h1', { zone: 'frontend', index: 0 }, 'f0', { option: 'optA' }),
    },
    {
      name: 'カードで攻撃すると、攻撃として攻撃側と対象が送信される',
      type: 'attack',
      payload: { attackerInstanceId: 'f0', targetInstanceId: 'of0' },
      invoke: (api) => api.attack('f0', 'of0'),
    },
    {
      name: 'スケールアップすると、スケールアップとして対象カードと対象ランクが送信される',
      type: 'scale_up',
      payload: { componentInstanceId: 'f0', targetRank: 'medium', instanceFamily: 'C' },
      invoke: (api) => api.scaleUp('f0', 'medium', 'C'),
    },
    {
      name: '収益を分配すると、収益化として分配内容が送信される',
      type: 'monetize',
      payload: { distributions: [{ componentInstanceId: 'b0', amount: 200 }, { componentInstanceId: 'b1', amount: 300 }] },
      invoke: (api) => api.distributeYield([
        { componentInstanceId: 'b0', amount: 200 },
        { componentInstanceId: 'b1', amount: 300 },
      ]),
    },
    {
      name: '手札を破棄すると、手札破棄として破棄するカードが送信される',
      type: 'discard_hand',
      payload: { cardInstanceIds: ['h7', 'h8'] },
      invoke: (api) => api.discardHand(['h7', 'h8']),
    },
    {
      name: '複数対象でイグニッションを使うと、イグニッション使用として対象一覧が送信される',
      type: 'use_ignition',
      payload: { instanceId: 's0', targetInstanceIds: ['of0', 'of1'] },
      invoke: (api) => api.activateIgnition('s0', ['of0', 'of1']),
    },
    {
      name: 'リアクティブを設定すると、リアクティブ設定として対象カードが送信される',
      type: 'set_reactive',
      payload: { instanceId: 's1' },
      invoke: (api) => api.setReactive('s1'),
    },
    {
      name: 'フェーズを終了すると、フェーズ終了として空の内容が送信される',
      type: 'end_phase',
      payload: {},
      invoke: (api) => api.endPhase(),
    },
    {
      name: '投了を理由なしで呼ぶと、理由 surrender で送信される',
      type: 'forfeit',
      payload: { reason: 'surrender' },
      invoke: (api) => api.forfeit(),
    },
    {
      name: '投了を理由付きで呼ぶと、その理由で送信される',
      type: 'forfeit',
      payload: { reason: 'turn_timeout' },
      invoke: (api) => api.forfeit('turn_timeout'),
    },
    {
      name: 'カード配置を対象・選択肢なしで呼ぶと、targetInstanceId と choiceData は undefined で送信される',
      type: 'play_card',
      payload: { cardInstanceId: 'h1', position: { zone: 'frontend', index: 0 }, targetInstanceId: undefined, choiceData: undefined },
      invoke: (api) => api.playCard('h1', { zone: 'frontend', index: 0 }),
    },
  ])('$name', ({ type, payload, invoke }) => {
    const { result } = renderHook(() => useBattleActions())
    invoke(result.current)

    expect(mockSendGameAction).toHaveBeenCalledWith(GAME_ID, type, payload)
  })

  it('対戦 ID が変わったとき、変更後の対戦 ID で送信する', () => {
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
