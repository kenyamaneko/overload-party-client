import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { usePlayerStore } from '@/stores/playerStore'
import { useLevelUpCheck } from '../useLevelUpCheck'

const ME_PATH = '*/api/v1/account/me'

describe('レベルアップ検出', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    usePlayerStore.setState({
      player: { player_id: 'p1', firebase_uid: 'f1', name: 'test', level: 5, exp: 100, is_premium: false, onboarding_status: 'completed', created_at: '', updated_at: '', level_exp_current: 100, level_exp_required: 300 },
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const advanceAndFlush = async (ms: number) => {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms)
    })
  }

  const playerData = (level: number) => ({
    player_id: 'p1', firebase_uid: 'f1', name: 'test', level, exp: 200, is_premium: false, onboarding_status: 'completed', created_at: '', updated_at: '', level_exp_current: 200, level_exp_required: 300,
  })

  describe('初回取得でレベルが上がっているとき', () => {
    it('新しいレベルを検出し、プレイヤー情報も更新する', async () => {
      server.use(http.get(ME_PATH, () => HttpResponse.json(playerData(7))))
      const { result } = renderHook(() => useLevelUpCheck())

      expect(result.current.newLevel).toBeNull()

      await advanceAndFlush(2_000)

      await vi.waitFor(() => expect(result.current.newLevel).toBe(7))
      expect(usePlayerStore.getState().player?.level).toBe(7)
    })

    it('リトライせず、プレイヤー情報の取得は1回だけ行う', async () => {
      let callCount = 0
      server.use(http.get(ME_PATH, () => {
        callCount++
        return HttpResponse.json(playerData(10))
      }))
      const { result } = renderHook(() => useLevelUpCheck())

      await advanceAndFlush(2_000)
      await vi.waitFor(() => expect(result.current.newLevel).toBe(10))
      await advanceAndFlush(3_000)

      expect(callCount).toBe(1)
    })
  })

  describe('初回取得でレベルが変わらないとき', () => {
    it('リトライで上がっていれば、リトライ後に新しいレベルを検出する', async () => {
      let callCount = 0
      server.use(http.get(ME_PATH, () => {
        callCount++
        return HttpResponse.json(playerData(callCount === 1 ? 5 : 6))
      }))

      const { result } = renderHook(() => useLevelUpCheck())

      await advanceAndFlush(2_000)
      await vi.waitFor(() => expect(callCount).toBe(1))
      expect(result.current.newLevel).toBeNull()

      await advanceAndFlush(3_000)
      await vi.waitFor(() => expect(result.current.newLevel).toBe(6))
    })

    it('リトライ後も変わらなければ、レベルアップは検出されず取得を2回行う', async () => {
      let callCount = 0
      server.use(http.get(ME_PATH, () => {
        callCount++
        return HttpResponse.json(playerData(5))
      }))
      const { result } = renderHook(() => useLevelUpCheck())

      await advanceAndFlush(2_000)
      await vi.waitFor(() => expect(callCount).toBe(1))
      await advanceAndFlush(3_000)
      await vi.waitFor(() => expect(callCount).toBe(2))
      await act(async () => {})

      expect(result.current.newLevel).toBeNull()
    })
  })

  it('レベルアップ検出後に通知を閉じると、検出が解除される', async () => {
    server.use(http.get(ME_PATH, () => HttpResponse.json(playerData(8))))
    const { result } = renderHook(() => useLevelUpCheck())

    await advanceAndFlush(2_000)
    await vi.waitFor(() => expect(result.current.newLevel).toBe(8))

    act(() => result.current.dismiss())
    expect(result.current.newLevel).toBeNull()
  })

  it('通信がネットワークエラーになったとき、newLevel は null のままで、リトライを含め 2 回取得を試みる', async () => {
    let callCount = 0
    server.use(http.get(ME_PATH, () => {
      callCount++
      return HttpResponse.error()
    }))
    const { result } = renderHook(() => useLevelUpCheck())

    await advanceAndFlush(2_000)
    await vi.waitFor(() => expect(callCount).toBe(1))
    await advanceAndFlush(3_000)
    await vi.waitFor(() => expect(callCount).toBe(2))
    await act(async () => {})

    expect(result.current.newLevel).toBeNull()
  })
})
