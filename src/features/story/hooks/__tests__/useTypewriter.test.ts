import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTypewriter } from '../useTypewriter'
import type { TextSegment } from '../../types'

/** Helper to create a simple text segment array from a string */
function seg(text: string): TextSegment[] {
  return [{ text }]
}

/** Join displayed segments into a single string for easy assertion */
function joinSegments(segments: TextSegment[]): string {
  return segments.map((s) => s.text).join('')
}

/** Advance timers step by step until all text is typed */
function typeAll(textLength: number, speed = 30) {
  for (let i = 0; i < textLength + 1; i++) {
    act(() => {
      vi.advanceTimersByTime(speed + 200) // +200 to cover punctuation pauses
    })
  }
}

describe('useTypewriter', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts with empty displayedSegments and isTyping true', () => {
    const { result } = renderHook(() => useTypewriter(seg('Hello')))
    expect(joinSegments(result.current.displayedSegments)).toBe('')
    expect(result.current.isTyping).toBe(true)
  })

  it('reveals one character every 30ms by default', () => {
    const { result } = renderHook(() => useTypewriter(seg('AB')))

    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A')
    expect(result.current.isTyping).toBe(true)

    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('AB')
  })

  it('sets isTyping to false after all characters are revealed', () => {
    const { result } = renderHook(() => useTypewriter(seg('Hi')))

    typeAll('Hi'.length)
    expect(result.current.isTyping).toBe(false)
    expect(joinSegments(result.current.displayedSegments)).toBe('Hi')
  })

  it('calls onComplete when all text is revealed', () => {
    const onComplete = vi.fn()
    renderHook(() => useTypewriter(seg('Hi'), { onComplete }))

    typeAll('Hi'.length)
    expect(onComplete).toHaveBeenCalledOnce()
  })

  it('skipToEnd reveals all text instantly', () => {
    const { result } = renderHook(() => useTypewriter(seg('Hello World')))

    act(() => {
      result.current.skipToEnd()
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('Hello World')
    expect(result.current.isTyping).toBe(false)
  })

  it('reset starts typing new text from the beginning', () => {
    const { result } = renderHook(() => useTypewriter(seg('Old')))

    // Skip to end
    act(() => {
      result.current.skipToEnd()
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('Old')

    // Reset with new text
    act(() => {
      result.current.reset(seg('New'))
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('')
    expect(result.current.isTyping).toBe(true)

    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('N')
  })

  it('respects custom speed', () => {
    const { result } = renderHook(() => useTypewriter(seg('AB'), { speed: 50 }))

    act(() => {
      vi.advanceTimersByTime(30)
    })
    // Should not have advanced yet at 30ms with speed=50
    expect(joinSegments(result.current.displayedSegments)).toBe('')

    act(() => {
      vi.advanceTimersByTime(20)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A')
  })

  it('adds extra pause at sentence-ending punctuation', () => {
    const { result } = renderHook(() =>
      useTypewriter(seg('A。B'), { speed: 30, punctuationPause: 150 }),
    )

    // Type 'A' at 30ms
    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A')

    // '。' should take 30 + 150 = 180ms (punctuation on current char to type)
    act(() => {
      vi.advanceTimersByTime(30)
    })
    // Only 60ms total after 'A', should not have typed '。' yet
    expect(joinSegments(result.current.displayedSegments)).toBe('A')

    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A。')
  })

  it('adds shorter pause at comma-like punctuation', () => {
    const { result } = renderHook(() =>
      useTypewriter(seg('A、B'), { speed: 30, punctuationPause: 150 }),
    )

    // Type 'A'
    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A')

    // '、' should take 30 + 75 = 105ms
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A')

    act(() => {
      vi.advanceTimersByTime(5)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A、')
  })

  it('handles empty text', () => {
    const { result } = renderHook(() => useTypewriter([]))
    expect(joinSegments(result.current.displayedSegments)).toBe('')
    expect(result.current.isTyping).toBe(false)
  })
})
