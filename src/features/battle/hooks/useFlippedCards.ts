import { useRef, useState, useEffect } from 'react'
import type { Field, OpponentField } from '@/types/game'

/**
 * Detects support cards that have been flipped from face-down to face-up.
 * Returns a Set of instanceIDs that are currently animating a flip.
 * The IDs are automatically cleared after `duration` ms.
 *
 * For player Field (DeployedSupport): faceUp=false -> faceUp=true is a flip.
 * For opponent OpponentField (HiddenDeployedSupport): faceDown=true -> faceDown=false is a flip.
 * Both are detected uniformly by tracking "was hidden" -> "now visible".
 */
export function useFlippedCards(field: Field | OpponentField | null, duration = 600): Set<string> {
  const prevHiddenRef = useRef<Map<string, boolean>>(new Map())
  const [flippedIds, setFlippedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!field) return

    const newFlipped = new Set<string>()
    const currentMap = new Map<string, boolean>()

    for (const slot of field.support) {
      if (!slot) continue
      // Determine if currently hidden: DeployedSupport uses faceUp, HiddenDeployedSupport uses faceDown
      const isHidden = 'faceUp' in slot ? !slot.faceUp : slot.faceDown
      currentMap.set(slot.instanceID, isHidden)

      // Was hidden before, now visible -> flip detected
      const prevHidden = prevHiddenRef.current.get(slot.instanceID)
      if (prevHidden === true && !isHidden) {
        newFlipped.add(slot.instanceID)
      }
    }

    prevHiddenRef.current = currentMap

    if (newFlipped.size === 0) return

    setFlippedIds(newFlipped)
    const timer = setTimeout(() => setFlippedIds(new Set()), duration)
    return () => clearTimeout(timer)
  }, [field, duration])

  return flippedIds
}
