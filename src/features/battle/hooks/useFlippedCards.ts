import { useState, useEffect } from 'react'
import type { Field, OpponentField } from '@/types/game'

/** support スロットを (instanceID -> isHidden) の Map に正規化する */
function collectHiddenMap(field: Field | OpponentField): Map<string, boolean> {
  const map = new Map<string, boolean>()
  for (const slot of field.support) {
    if (!slot) continue
    const isHidden = 'faceUp' in slot ? !slot.faceUp : slot.faceDown
    map.set(slot.instanceID, isHidden)
  }
  return map
}

/** 2 つの hidden-Map が同じキー集合と同じ値を持つかを判定する */
function hiddenMapsEqual(a: Map<string, boolean>, b: Map<string, boolean>): boolean {
  if (a.size !== b.size) return false
  for (const [id, isHidden] of a) {
    if (b.get(id) !== isHidden) return false
  }
  return true
}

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
  // render 中に前回 hidden 状態と比較して新規フリップを検出する。
  // 「props 変更時の state 調整」パターンで effect 内 setState を回避し、
  // field の参照ではなく状態の中身で比較することで親側の不安定な参照に依存しない。
  const [trackedHidden, setTrackedHidden] = useState<Map<string, boolean>>(new Map())
  const [flippedIds, setFlippedIds] = useState<Set<string>>(new Set())

  if (field) {
    const currentHidden = collectHiddenMap(field)
    if (!hiddenMapsEqual(trackedHidden, currentHidden)) {
      const newFlipped = new Set<string>()
      for (const [id, isHidden] of currentHidden) {
        if (trackedHidden.get(id) === true && !isHidden) {
          newFlipped.add(id)
        }
      }
      setTrackedHidden(currentHidden)
      if (newFlipped.size > 0) {
        setFlippedIds(newFlipped)
      }
    }
  }

  useEffect(() => {
    if (flippedIds.size === 0) return
    const timer = setTimeout(() => setFlippedIds(new Set()), duration)
    return () => clearTimeout(timer)
  }, [flippedIds, duration])

  return flippedIds
}
