import { describe, it, expect, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useMatchmaking } from '../useMatchmaking'

vi.mock('@/lib/ws', () => ({
  wsClient: {
    sendMatchmakingCancel: vi.fn(),
  },
}))

describe('待機時間の分:秒表示', () => {
  it.each([
    { secs: 0, text: '0:00' },
    { secs: 59, text: '0:59' },
    { secs: 60, text: '1:00' },
    { secs: 605, text: '10:05' },
  ])('経過 $secs 秒は $text と表示される', ({ secs, text }) => {
    const { result } = renderHook(() => useMatchmaking(), { wrapper: MemoryRouter })

    expect(result.current.formatTime(secs)).toBe(text)
  })
})
