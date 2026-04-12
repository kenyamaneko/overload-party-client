import { useState, useCallback, useEffect } from 'react'
import type { Field, OpponentField } from '@/types/game'
import { getZoneSlots } from '@/lib/battle/fieldUtils'

interface UseAttackSelectionOptions {
  currentPhase: string | null
  currentTurn: number
  isMyTurn: boolean
  isAnimating: boolean
  myField: Field | null
  opponentField: OpponentField | null
  attackableIds: Set<string>
  canAttackWith: (sourceInstanceId: string) => string[]
  attack: (attackerInstanceId: string, targetInstanceId: string) => void
}

interface UseAttackSelectionResult {
  selectedAttackerId: string | null
  attackTargetIds: Set<string>
  handleMyFieldClick: (zone: string, index: number) => void
  handleOpponentFieldClick: (zone: string, index: number) => void
  clearAttackSelection: () => void
}

/** useAttackSelection は攻撃対象選択を管理するフックです */
export function useAttackSelection({
  currentPhase,
  currentTurn,
  isMyTurn,
  isAnimating,
  myField,
  opponentField,
  attackableIds,
  canAttackWith,
  attack,
}: UseAttackSelectionOptions): UseAttackSelectionResult {
  const [selectedAttackerId, setSelectedAttackerId] = useState<string | null>(null)
  const [attackTargetIds, setAttackTargetIds] = useState<Set<string>>(new Set())

  // フェーズ・ターンが変わったら選択をリセット
  useEffect(() => {
    setSelectedAttackerId(null)
    setAttackTargetIds(new Set())
  }, [currentPhase, currentTurn, isMyTurn])

  const clearAttackSelection = useCallback(() => {
    setSelectedAttackerId(null)
    setAttackTargetIds(new Set())
  }, [])

  const handleMyFieldClick = useCallback(
    (zone: string, index: number) => {
      if (currentPhase !== 'battle' || !isMyTurn || isAnimating || !myField) return

      const slot = getZoneSlots(myField, zone)[index]
      if (!slot) return

      const { instanceID } = slot
      if (!attackableIds.has(instanceID)) return

      // 同じカードを再クリックで選択解除
      if (selectedAttackerId === instanceID) {
        clearAttackSelection()
        return
      }

      setSelectedAttackerId(instanceID)
      setAttackTargetIds(new Set(canAttackWith(instanceID)))
    },
    [currentPhase, isMyTurn, isAnimating, myField, attackableIds, selectedAttackerId, canAttackWith, clearAttackSelection],
  )

  const handleOpponentFieldClick = useCallback(
    (zone: string, index: number) => {
      if (!selectedAttackerId || !opponentField) return

      const slot = getZoneSlots(opponentField, zone)[index]
      if (!slot || !attackTargetIds.has(slot.instanceID)) return

      attack(selectedAttackerId, slot.instanceID)
      clearAttackSelection()
    },
    [selectedAttackerId, attackTargetIds, opponentField, attack, clearAttackSelection],
  )

  return { selectedAttackerId, attackTargetIds, handleMyFieldClick, handleOpponentFieldClick, clearAttackSelection }
}
