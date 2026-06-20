import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import type { TextSegment } from '../types'

const LONG_PAUSE_CHARS = new Set(['。', '！', '？', '!', '?', '.'])
const SHORT_PAUSE_CHARS = new Set(['、', ',', ';', ':'])

interface UseTypewriterOptions {
  /** Milliseconds per character (default: 30) */
  speed?: number
  /** Extra milliseconds at sentence-ending punctuation (default: 150) */
  punctuationPause?: number
  /** Called when all text has been revealed */
  onComplete?: () => void
}

interface UseTypewriterReturn {
  /** Currently visible segments */
  displayedSegments: TextSegment[]
  /** Whether text is still being revealed */
  isTyping: boolean
  /** Skip to end — reveal all segments instantly */
  skipToEnd: () => void
  /** Reset with new segments and restart typing */
  reset: (newSegments: TextSegment[]) => void
}

/** Total number of typewriter steps for the given segments.
 *  Ruby-annotated segments count as 1 step (revealed atomically). */
function countTotalSteps(segments: TextSegment[]): number {
  return segments.reduce((sum, seg) => sum + (seg.ruby ? 1 : seg.text.length), 0)
}

/** The last character revealed at a given step (for punctuation pause logic). */
function getCharAtStep(segments: TextSegment[], step: number): string | undefined {
  let remaining = step
  for (const seg of segments) {
    const steps = seg.ruby ? 1 : seg.text.length
    if (remaining < steps) {
      return seg.ruby ? seg.text[seg.text.length - 1] : seg.text[remaining]
    }
    remaining -= steps
  }
  return undefined
}

/** Slice segments to reveal only the first `steps` steps. */
function sliceSegments(segments: TextSegment[], steps: number): TextSegment[] {
  const result: TextSegment[] = []
  let remaining = steps
  for (const seg of segments) {
    if (remaining <= 0) break
    if (seg.ruby) {
      result.push(seg)
      remaining -= 1
    } else if (seg.text.length <= remaining) {
      result.push(seg)
      remaining -= seg.text.length
    } else {
      result.push({ text: seg.text.slice(0, remaining) })
      remaining = 0
    }
  }
  return result
}

/** useTypewriter はタイプライター風テキスト表示を管理するフックです */
export function useTypewriter(
  initialSegments: TextSegment[],
  options: UseTypewriterOptions = {},
): UseTypewriterReturn {
  const { speed = 30, punctuationPause = 150, onComplete } = options
  const [segments, setSegments] = useState(initialSegments)
  const [stepIndex, setStepIndex] = useState(0)
  // onComplete を ref に格納し、後続の effect 依存配列から除外することで
  // コールバック差し替えだけで typewriter が再実行されるのを防ぐ
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const total = useMemo(() => countTotalSteps(segments), [segments])
  const isTyping = stepIndex < total

  useEffect(() => {
    if (stepIndex >= total) {
      if (total > 0) onCompleteRef.current?.()
      return
    }

    const char = getCharAtStep(segments, stepIndex)
    let delay = speed
    if (char && LONG_PAUSE_CHARS.has(char)) {
      delay += punctuationPause
    } else if (char && SHORT_PAUSE_CHARS.has(char)) {
      delay += punctuationPause * 0.5
    }

    const timer = setTimeout(() => setStepIndex((s) => s + 1), delay)
    return () => clearTimeout(timer)
  }, [stepIndex, total, segments, speed, punctuationPause])

  const skipToEnd = useCallback(() => {
    setStepIndex(total)
  }, [total])

  const reset = useCallback((newSegments: TextSegment[]) => {
    setSegments(newSegments)
    setStepIndex(0)
  }, [])

  const displayedSegments = useMemo(
    () => sliceSegments(segments, stepIndex),
    [segments, stepIndex],
  )

  return { displayedSegments, isTyping, skipToEnd, reset }
}
