import { useState, useEffect, useCallback, useRef } from 'react'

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
  /** Currently visible portion of text */
  displayedText: string
  /** Whether text is still being revealed */
  isTyping: boolean
  /** Skip to end — reveal all text instantly */
  skipToEnd: () => void
  /** Reset with new text and restart typing */
  reset: (newText: string) => void
}

export function useTypewriter(
  initialText: string,
  options: UseTypewriterOptions = {},
): UseTypewriterReturn {
  const { speed = 30, punctuationPause = 150, onComplete } = options
  const [text, setText] = useState(initialText)
  const [charIndex, setCharIndex] = useState(0)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const isTyping = charIndex < text.length

  useEffect(() => {
    if (charIndex >= text.length) {
      if (text.length > 0) {
        onCompleteRef.current?.()
      }
      return
    }

    const justTyped = text[charIndex]
    let delay = speed
    if (justTyped && LONG_PAUSE_CHARS.has(justTyped)) {
      delay += punctuationPause
    } else if (justTyped && SHORT_PAUSE_CHARS.has(justTyped)) {
      delay += punctuationPause * 0.5
    }

    const timer = setTimeout(() => setCharIndex((c) => c + 1), delay)
    return () => clearTimeout(timer)
  }, [charIndex, text, speed, punctuationPause])

  const skipToEnd = useCallback(() => {
    setCharIndex(text.length)
  }, [text])

  const reset = useCallback((newText: string) => {
    setText(newText)
    setCharIndex(0)
  }, [])

  // Handle external text change (e.g., from prop)
  useEffect(() => {
    if (initialText !== text) {
      setText(initialText)
      setCharIndex(0)
    }
    // Only react to initialText changes, not internal text state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialText])

  return {
    displayedText: text.slice(0, charIndex),
    isTyping,
    skipToEnd,
    reset,
  }
}
