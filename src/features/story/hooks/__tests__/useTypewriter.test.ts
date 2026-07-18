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

describe('テキストのタイプライター表示', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('初期状態では displayedSegments が空で、isTyping が true になる', () => {
    const { result } = renderHook(() => useTypewriter(seg('Hello')))
    expect(joinSegments(result.current.displayedSegments)).toBe('')
    expect(result.current.isTyping).toBe(true)
  })

  it('既定速度のとき、30msごとに1文字ずつ表示され「A」「AB」と進む', () => {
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

  it('全文字を表示し終えると、isTyping が false になり全文が表示される', () => {
    const { result } = renderHook(() => useTypewriter(seg('Hi')))

    typeAll('Hi'.length)
    expect(result.current.isTyping).toBe(false)
    expect(joinSegments(result.current.displayedSegments)).toBe('Hi')
  })

  it('全文を表示し終えると、onComplete が1回呼ばれる', () => {
    const onComplete = vi.fn()
    renderHook(() => useTypewriter(seg('Hi'), { onComplete }))

    typeAll('Hi'.length)
    expect(onComplete).toHaveBeenCalledOnce()
  })

  it('skipToEnd を呼ぶと、全文が即座に表示され isTyping が false になる', () => {
    const { result } = renderHook(() => useTypewriter(seg('Hello World')))

    act(() => {
      result.current.skipToEnd()
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('Hello World')
    expect(result.current.isTyping).toBe(false)
  })

  it('reset に新しいテキストを渡すと、先頭から表示し直し1文字目「N」が出る', () => {
    const { result } = renderHook(() => useTypewriter(seg('Old')))

    act(() => {
      result.current.skipToEnd()
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('Old')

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

  it('speed に50を指定すると、30ms時点では未表示で50ms時点で最初の1文字「A」が表示される', () => {
    const { result } = renderHook(() => useTypewriter(seg('AB'), { speed: 50 }))

    act(() => {
      vi.advanceTimersByTime(30)
    })
    // speed=50 で 30ms 時点ではまだ進行していないはず
    expect(joinSegments(result.current.displayedSegments)).toBe('')

    act(() => {
      vi.advanceTimersByTime(20)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A')
  })

  it('文末の句点「。」の直前で追加ポーズが入り、30+150ms経過後に「A。」が表示される', () => {
    const { result } = renderHook(() =>
      useTypewriter(seg('A。B'), { speed: 30, punctuationPause: 150 }),
    )

    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A')

    // '。' should take 30 + 150 = 180ms (punctuation on current char to type)
    act(() => {
      vi.advanceTimersByTime(30)
    })
    // 'A' から合計 60ms では '。' はまだ入力されていないはず
    expect(joinSegments(result.current.displayedSegments)).toBe('A')

    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A。')
  })

  it('読点「、」では句点より短いポーズが入り、30+75ms経過後に「A、」が表示される', () => {
    const { result } = renderHook(() =>
      useTypewriter(seg('A、B'), { speed: 30, punctuationPause: 150 }),
    )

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

  it('空テキストのとき、displayedSegments は空で isTyping が false になる', () => {
    const { result } = renderHook(() => useTypewriter([]))
    expect(joinSegments(result.current.displayedSegments)).toBe('')
    expect(result.current.isTyping).toBe(false)
  })

  it('空のテキストでは、完了通知が呼ばれない', () => {
    const onComplete = vi.fn()
    renderHook(() => useTypewriter([], { onComplete }))
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('ルビ付きセグメントは、1 ステップで丸ごと表示される', () => {
    const { result } = renderHook(() =>
      useTypewriter([{ text: 'A' }, { text: '彼方', ruby: 'かなた' }]),
    )

    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A')

    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(joinSegments(result.current.displayedSegments)).toBe('A彼方')
    expect(result.current.displayedSegments[1]).toEqual({ text: '彼方', ruby: 'かなた' })
  })
})
