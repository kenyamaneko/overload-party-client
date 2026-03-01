import { useRef, useState, useEffect } from 'react'

/**
 * Detects card draws by monitoring hand count increases.
 * Returns drawing state and number of cards drawn.
 */
export function useDrawAnimation(handCount: number, duration = 500) {
  const prevCountRef = useRef(handCount)
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawCount, setDrawCount] = useState(0)

  useEffect(() => {
    const prev = prevCountRef.current
    prevCountRef.current = handCount

    if (handCount > prev) {
      const drawn = handCount - prev
      setDrawCount(drawn)
      setIsDrawing(true)

      const timer = setTimeout(() => {
        setIsDrawing(false)
        setDrawCount(0)
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [handCount, duration])

  return { isDrawing, drawCount }
}
