import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePlayerStore } from '@/stores/playerStore'

const mockGetPlayer = vi.fn()
vi.mock('@/lib/api', () => ({
  api: { getPlayer: () => mockGetPlayer() },
}))

import { useLevelUpCheck } from '../useLevelUpCheck'

describe('useLevelUpCheck', () => {
  beforeEach(() => {
    vi.clearAllMocks()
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
      vi.advanceTimersByTime(ms)
    })
  }

  const playerData = (level: number) => ({
    ok: true,
    data: { player_id: 'p1', firebase_uid: 'f1', name: 'test', level, exp: 200, is_premium: false, onboarding_status: 'completed', created_at: '', updated_at: '', level_exp_current: 200, level_exp_required: 300 },
    status: 200,
  })

  it('detects level up on initial fetch', async () => {
    mockGetPlayer.mockResolvedValue(playerData(7))
    const { result } = renderHook(() => useLevelUpCheck())

    expect(result.current.newLevel).toBeNull()

    await advanceAndFlush(2_000)

    expect(result.current.newLevel).toBe(7)
    expect(usePlayerStore.getState().player?.level).toBe(7)
  })

  it('retries once if level unchanged on first fetch', async () => {
    mockGetPlayer
      .mockResolvedValueOnce(playerData(5))
      .mockResolvedValueOnce(playerData(6))

    const { result } = renderHook(() => useLevelUpCheck())

    await advanceAndFlush(2_000)
    expect(result.current.newLevel).toBeNull()

    await advanceAndFlush(3_000)
    expect(result.current.newLevel).toBe(6)
  })

  it('stays null when level does not change after retry', async () => {
    mockGetPlayer.mockResolvedValue(playerData(5))
    const { result } = renderHook(() => useLevelUpCheck())

    await advanceAndFlush(2_000)
    await advanceAndFlush(3_000)

    expect(result.current.newLevel).toBeNull()
    expect(mockGetPlayer).toHaveBeenCalledTimes(2)
  })

  it('dismiss clears newLevel', async () => {
    mockGetPlayer.mockResolvedValue(playerData(8))
    const { result } = renderHook(() => useLevelUpCheck())

    await advanceAndFlush(2_000)
    expect(result.current.newLevel).toBe(8)

    act(() => result.current.dismiss())
    expect(result.current.newLevel).toBeNull()
  })

  it('does not throw when api.getPlayer rejects', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockGetPlayer.mockRejectedValue(new Error('network error'))
    const { result } = renderHook(() => useLevelUpCheck())

    await advanceAndFlush(2_000)
    await advanceAndFlush(3_000)

    expect(result.current.newLevel).toBeNull()
    expect(warnSpy).toHaveBeenCalledWith(
      '[useLevelUpCheck] unexpected error:',
      expect.any(Error),
    )
    warnSpy.mockRestore()
  })

  it('does not retry when initial fetch detects level up', async () => {
    mockGetPlayer.mockResolvedValue(playerData(10))
    renderHook(() => useLevelUpCheck())

    await advanceAndFlush(2_000)
    await advanceAndFlush(3_000)

    expect(mockGetPlayer).toHaveBeenCalledTimes(1)
  })
})
