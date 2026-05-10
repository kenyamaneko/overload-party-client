import { useState, useEffect } from 'react'
import type { Field, OpponentField } from '@/types/game'

/**
 * Collects all instanceIds from a field (player or opponent).
 */
function collectInstanceIds(field: Field | OpponentField): Set<string> {
  const ids = new Set<string>()
  for (const slot of field.frontend) {
    if (slot) ids.add(slot.instanceID)
  }
  for (const slot of field.backend) {
    if (slot) ids.add(slot.instanceID)
  }
  for (const slot of field.support) {
    if (slot) ids.add(slot.instanceID)
  }
  return ids
}

/** 2 つの ID Set が同じ要素集合を持つかを判定する */
function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false
  for (const id of a) {
    if (!b.has(id)) return false
  }
  return true
}

/**
 * Detects newly placed cards on a field by comparing previous and current
 * field state. Returns a Set of instanceIds that appeared since the last render.
 *
 * The placed IDs are cleared automatically after `duration` ms.
 */
export function usePlacedCards(field: Field | OpponentField | null, duration = 600): Set<string> {
  // render 中に前回 ID 集合と比較して新規配置 ID を検出する。
  // 「props 変更時の state 調整」パターンで effect 内 setState を回避し、
  // タイマーによる Set クリアは別 effect で行う。
  // field 参照ではなく ID 集合の中身で比較することで、
  // 親が render 毎に新しい field オブジェクトを生成しても無限ループにならない。
  const [trackedIds, setTrackedIds] = useState<Set<string>>(new Set())
  const [placedIds, setPlacedIds] = useState<Set<string>>(new Set())

  if (field) {
    const currentIds = collectInstanceIds(field)
    if (!setsEqual(trackedIds, currentIds)) {
      const newIds = new Set<string>()
      for (const id of currentIds) {
        if (!trackedIds.has(id)) newIds.add(id)
      }
      setTrackedIds(currentIds)
      if (newIds.size > 0) {
        setPlacedIds(newIds)
      }
    }
  }

  useEffect(() => {
    if (placedIds.size === 0) return
    const timer = setTimeout(() => setPlacedIds(new Set()), duration)
    return () => clearTimeout(timer)
  }, [placedIds, duration])

  return placedIds
}
