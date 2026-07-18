import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGameStore } from '@/stores/gameStore'
import { mockStates } from '@/test/mocks/mockGameState'
import type { ClientGameState } from '@/types/game'

vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: unknown[] }) => unknown) =>
    selector({ allCards: [] }),
}))

vi.mock('@/lib/audio/audioManager', () => ({
  playSE: vi.fn(),
}))

 
const { playSE } = vi.mocked(
  await import('@/lib/audio/audioManager'),
)

vi.mock('@/lib/factions', () => ({
  getFactionDisplay: () => ({
    gradient: '',
    border: 'rgba(100,100,100,0.4)',
    theme: { primary: '#999', secondary: '#bbb', bg: '#111', border: '#222', glow: '', surface: '#000', tint: '' },
  }),
}))

import { useBattleAnimations } from '../useBattleAnimations'

describe('バトルアニメーションキューの管理', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    useGameStore.setState({
      currentGameId: null,
      gameState: mockStates.mainPhaseMyTurn(),
      gameOver: null,
      lastRejection: null,
      isInQueue: false,
      actionQueue: [],
      pendingFinalState: null,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('初期状態では isAnimating が false・currentAction が null になる', () => {
    const { result } = renderHook(() => useBattleAnimations())
    expect(result.current.isAnimating).toBe(false)
    expect(result.current.currentAction).toBeNull()
  })

  it('アクションをキューに積むと、isAnimating が true・currentAction が非 null になる', async () => {
    const { result } = renderHook(() => useBattleAnimations())

    const action = {
      action_type: 'play_card',
      action_data: { cardInstanceId: 'h1' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    // processNext の開始を待機
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(result.current.isAnimating).toBe(true)
    expect(result.current.currentAction).not.toBeNull()
  })

  it('アクションを処理し遅延後に isAnimating が false・currentAction が null になりキューが空になる', async () => {
    const { result } = renderHook(() => useBattleAnimations())

    const action = {
      action_type: 'play_card',
      action_data: { cardInstanceId: 'h1' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    // processNext と play_card の遅延（2000ms）を待機
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(result.current.isAnimating).toBe(false)
    expect(result.current.currentAction).toBeNull()
    expect(useGameStore.getState().actionQueue).toHaveLength(0)
  })

  it('複数アクションを順番に処理し、1 件目の遅延後もアニメーション中でキューに 1 件残り、2 件目の遅延後にアニメーションが終わりキューが空になる', async () => {
    const { result } = renderHook(() => useBattleAnimations())

    const action1 = {
      action_type: 'play_card',
      action_data: { cardInstanceId: 'h1' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }
    const action2 = {
      action_type: 'scale_up',
      action_data: { componentInstanceId: 'f0' },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action1)
      useGameStore.getState().enqueueAction(action2)
    })

    // 処理開始
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(result.current.isAnimating).toBe(true)

    // 最初のアクションの遅延後（play_card = 2000ms）、action1 がデキューされる。
    // action2 は再帰的な processNext でまだ処理中のためキューに残る
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(result.current.isAnimating).toBe(true)
    expect(useGameStore.getState().actionQueue).toHaveLength(1)

    // 2番目のアクションの遅延後（scale_up = 2000ms）
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(result.current.isAnimating).toBe(false)
    expect(useGameStore.getState().actionQueue).toHaveLength(0)
  })

  it.each([
    { action_type: 'play_card', action_data: { cardInstanceId: 'h1' }, sound: 'card_play' },
    { action_type: 'attack', action_data: { attackerId: 'f0', targetId: 'opp-f0', damage: 10, destroyed: false }, sound: 'attack' },
    { action_type: 'scale_up', action_data: { componentInstanceId: 'f0' }, sound: 'scale_up' },
    { action_type: 'use_ignition', action_data: { instanceId: 's0' }, sound: 'use_ignition' },
    { action_type: 'monetize', action_data: { distributions: [] }, sound: 'monetize' },
  ])('$action_type アクションを処理すると SE $sound が再生される', async ({ action_type, action_data, sound }) => {
    renderHook(() => useBattleAnimations())

    const action = {
      action_type,
      action_data,
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(playSE).toHaveBeenCalledWith(sound)
  })

  it('end_phase アクションを処理しても SE は再生されない', async () => {
    renderHook(() => useBattleAnimations())

    const action = {
      action_type: 'end_phase',
      action_data: {},
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(playSE).not.toHaveBeenCalled()
  })

  it('全アクション処理後、pending state が gameState に適用され pendingFinalState が null になる', async () => {
    renderHook(() => useBattleAnimations())

    const pendingState = mockStates.battlePhaseMyTurn()

    const action = {
      action_type: 'end_phase',
      action_data: {},
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    act(() => {
      useGameStore.getState().enqueueAction(action)
      useGameStore.getState().setPendingFinalState(pendingState)
    })

    // アクション処理（end_phase = 2000ms）
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(useGameStore.getState().gameState).toEqual(pendingState)
    expect(useGameStore.getState().pendingFinalState).toBeNull()
  })

  describe('対戦開始バナー', () => {
    const battleStartAction = {
      action_type: 'battle_start',
      action_data: {
        match_type: 'pvp',
        my_name: 'テストプレイヤー',
        my_level: 5,
        opponent_name: 'テスト対戦相手',
        opponent_level: 6,
      },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    it('対戦開始の通知を処理すると、対戦開始の効果音が鳴り両者の名前とレベルのバナーが出る', async () => {
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(battleStartAction)
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(0)
      })

      expect(playSE).toHaveBeenCalledWith('battle_start')
      expect(result.current.battleStart).toEqual({
        myName: 'テストプレイヤー',
        myLevel: 5,
        opponentName: 'テスト対戦相手',
        opponentLevel: 6,
        matchType: 'pvp',
      })
    })

    it('対戦開始バナーは 3400ms 経過で消える', async () => {
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(battleStartAction)
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(3400)
      })

      expect(result.current.battleStart).toBeNull()
    })
  })

  describe('ターン開始バナー', () => {
    const turnStartAction = {
      action_type: 'turn_start',
      action_data: { is_my_turn: true, turn: 3 },
      state: mockStates.mainPhaseMyTurn(),
      sequence: 1,
    }

    it('ターン開始の通知を処理すると、ターン開始の効果音が鳴り手番とターン数のバナーが出る', async () => {
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(turnStartAction)
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(0)
      })

      expect(playSE).toHaveBeenCalledWith('turn_start')
      expect(result.current.turnBanner).toEqual({ isMyTurn: true, turn: 3 })
    })

    it('ターンバナーは 2100ms 経過で消える', async () => {
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(turnStartAction)
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2100)
      })

      expect(result.current.turnBanner).toBeNull()
    })
  })

  describe('攻撃演出', () => {
    /** 対戦フェイズの盤面 (相手フロントエンド 'of0' の AV のみ差し替える) */
    function stateWithTargetAV(av: number | 'removed'): ClientGameState {
      const base = mockStates.battlePhaseMyTurn()
      const target = base.oppView.field.frontend[0]!
      return {
        ...base,
        oppView: {
          ...base.oppView,
          field: {
            ...base.oppView.field,
            frontend: [
              av === 'removed' ? null : { ...target, currentAV: av },
              base.oppView.field.frontend[1] ?? null,
              base.oppView.field.frontend[2] ?? null,
            ],
          },
        },
      }
    }

    function attackAction(postState: ReturnType<typeof stateWithTargetAV>) {
      return {
        action_type: 'attack',
        action_data: { attackerId: 'f0', targetId: 'of0', damage: 0, destroyed: false },
        state: postState,
        sequence: 1,
      }
    }

    it('対象の AV が 500 から 300 に減ると、ダメージ 200 の攻撃演出が積まれ対象が被弾状態になる', async () => {
      useGameStore.setState({ gameState: stateWithTargetAV(500) })
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(attackAction(stateWithTargetAV(300)))
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(0)
      })

      const attackEvents = result.current.events.filter((e) => e.type === 'attack')
      expect(attackEvents).toHaveLength(1)
      expect((attackEvents[0]!.content as { props: { damage: number } }).props.damage).toBe(200)
      expect(result.current.hitIds.has('of0')).toBe(true)
    })

    it('対象の AV が 0 になると、撃破の効果音が鳴り対象が退場状態になる', async () => {
      useGameStore.setState({ gameState: stateWithTargetAV(500) })
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(attackAction(stateWithTargetAV(0)))
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(180)
      })

      expect(playSE).toHaveBeenCalledWith('destroy')
      expect(result.current.dyingIds.has('of0')).toBe(true)
      expect(result.current.events.some((e) => e.type === 'destroy')).toBe(true)
    })

    it('攻撃後の盤面から対象が消えていると、撃破として扱われる (ダメージは攻撃前の AV 全量 500)', async () => {
      useGameStore.setState({ gameState: stateWithTargetAV(500) })
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(attackAction(stateWithTargetAV('removed')))
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(180)
      })

      const attackEvents = result.current.events.filter((e) => e.type === 'attack')
      expect((attackEvents[0]!.content as { props: { damage: number } }).props.damage).toBe(500)
      expect(playSE).toHaveBeenCalledWith('destroy')
      expect(result.current.dyingIds.has('of0')).toBe(true)
    })

    it('対象が生存すると、撃破の効果音は鳴らない', async () => {
      useGameStore.setState({ gameState: stateWithTargetAV(500) })
      renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(attackAction(stateWithTargetAV(300)))
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(200)
      })

      expect(playSE).not.toHaveBeenCalledWith('destroy')
    })
  })

  describe('ドロー演出', () => {
    function withHandCount(n: number) {
      const base = mockStates.battlePhaseMyTurn()
      const hand = Array.from({ length: n }, (_, i) => ({ instanceID: `h${i}`, cardID: 'TST-0001', artNo: 0 }))
      return { ...base, myView: { ...base.myView, hand } }
    }

    function endPhaseAction(postState: ReturnType<typeof withHandCount>) {
      return { action_type: 'end_phase', action_data: {}, state: postState, sequence: 1 }
    }

    it('手札が 1 枚から 3 枚に増えると、2 枚のドロー演出が出る', async () => {
      useGameStore.setState({ gameState: withHandCount(1) })
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(endPhaseAction(withHandCount(3)))
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2100)
      })

      expect(result.current.drawInfo).toEqual({ count: 2 })
    })

    it('ドロー演出は 600ms 経過で消える', async () => {
      useGameStore.setState({ gameState: withHandCount(1) })
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(endPhaseAction(withHandCount(3)))
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2100)
      })
      expect(result.current.drawInfo).toEqual({ count: 2 })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(600)
      })
      expect(result.current.drawInfo).toBeNull()
    })

    it('手札が同数のままだと、ドロー演出は出ない', async () => {
      useGameStore.setState({ gameState: withHandCount(2) })
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(endPhaseAction(withHandCount(2)))
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2100)
      })

      expect(result.current.drawInfo).toBeNull()
    })

    it('手札が減ると、ドロー演出は出ない', async () => {
      useGameStore.setState({ gameState: withHandCount(3) })
      const { result } = renderHook(() => useBattleAnimations())

      act(() => {
        useGameStore.getState().enqueueAction(endPhaseAction(withHandCount(1)))
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2100)
      })

      expect(result.current.drawInfo).toBeNull()
    })
  })
})
