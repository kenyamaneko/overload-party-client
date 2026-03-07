import { useRef, useState, useEffect } from 'react'
import type { Field, OpponentField } from '@/types/game'

/**
 * Detects support cards that have been flipped from face-down to face-up.
 * Returns a Set of instanceIds that are currently animating a flip.
 * The IDs are automatically cleared after `duration` ms.
 */
export function useFlippedCards(field: Field | OpponentField | null, duration = 600): Set<string> {
  const prevFaceUpRef = useRef<Map<string, boolean>>(new Map())
  const [flippedIds, setFlippedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!field) return

    const newFlipped = new Set<string>()
    const currentMap = new Map<string, boolean>()

    for (const slot of field.support) {
      if (!slot) continue
      currentMap.set(slot.instanceId, slot.faceUp)

      // Was face-down before, now face-up → flip detected
      const prevFaceUp = prevFaceUpRef.current.get(slot.instanceId)
      if (prevFaceUp === false && slot.faceUp) {
        newFlipped.add(slot.instanceId)
      }
    }

    prevFaceUpRef.current = currentMap

    if (newFlipped.size === 0) return

    setFlippedIds(newFlipped)
    const timer = setTimeout(() => setFlippedIds(new Set()), duration)
    return () => clearTimeout(timer)
  }, [field, duration])

  return flippedIds
}
