import { useState, useCallback } from 'react'
import type { AnimationEvent } from '../components/animations/AnimationLayer'

/**
 * Manages a queue of battle animations.
 * In full implementation, this would diff gameState snapshots
 * to detect events (card played, attacked, destroyed) and
 * enqueue corresponding animations.
 */
export function useBattleAnimations() {
  const [events, setEvents] = useState<AnimationEvent[]>([])

  const enqueue = useCallback((event: AnimationEvent) => {
    setEvents((prev) => [...prev, event])
  }, [])

  const onComplete = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  return { events, enqueue, onComplete }
}
