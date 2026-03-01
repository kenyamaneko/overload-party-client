import { useRef, useState, useEffect } from 'react'
import type { Field, OpponentField } from '@/types/game'

/**
 * Collects all instanceIds from a field (player or opponent).
 */
function collectInstanceIds(field: Field | OpponentField): Set<string> {
  const ids = new Set<string>()
  for (const slot of field.frontend) {
    if (slot) ids.add(slot.instanceId)
  }
  for (const slot of field.backend) {
    if (slot) ids.add(slot.instanceId)
  }
  for (const slot of field.support) {
    if (slot) ids.add(slot.instanceId)
  }
  return ids
}

/**
 * Detects newly placed cards on a field by comparing previous and current
 * field state. Returns a Set of instanceIds that appeared since the last render.
 *
 * The placed IDs are cleared automatically after `duration` ms.
 */
export function usePlacedCards(field: Field | OpponentField | null, duration = 600): Set<string> {
  const prevIdsRef = useRef<Set<string>>(new Set())
  const [placedIds, setPlacedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!field) return

    const currentIds = collectInstanceIds(field)
    const newIds = new Set<string>()

    for (const id of currentIds) {
      if (!prevIdsRef.current.has(id)) {
        newIds.add(id)
      }
    }

    prevIdsRef.current = currentIds

    if (newIds.size === 0) return

    setPlacedIds(newIds)
    const timer = setTimeout(() => setPlacedIds(new Set()), duration)
    return () => clearTimeout(timer)
  }, [field, duration])

  return placedIds
}
