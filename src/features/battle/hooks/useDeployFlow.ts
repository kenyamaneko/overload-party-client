import { useState, useCallback, useRef, useMemo } from 'react'
import type { ClientGameState, Field, Zone } from '@/types/game'
import type { CardDefinition } from '@kenyamaneko/overload-party-api-card'
import { getZoneSlots } from '@/lib/battle/fieldUtils'

interface UseDeployFlowParams {
  gameState: ClientGameState | null
  myField: Field | null
  currentPhase: string | null
  canPlayCard: (handInstanceID: string) => { zones: string[]; targets: string[]; choiceOptions?: string[] } | null
  playCard: (cardInstanceId: string, slot: { zone: Zone; index: number }, targetInstanceId?: string, extra?: { option: string }) => void
  allCards: CardDefinition[]
  clearAttackSelection: () => void
  handleMyFieldClick: (zone: string, index: number) => void
}

/** useDeployFlow はカードデプロイの段階的フローを管理するフックです */
export function useDeployFlow({
  gameState,
  myField,
  currentPhase,
  canPlayCard,
  playCard,
  allCards,
  clearAttackSelection,
  handleMyFieldClick,
}: UseDeployFlowParams) {
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [placedInstanceId, setPlacedInstanceId] = useState<string | null>(null)
  const placedTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const validSlots = useMemo<Set<string>>(() => {
    if (!selectedCardId) return new Set()
    const playAction = canPlayCard(selectedCardId)
    if (!playAction) return new Set()
    return new Set(playAction.zones)
  }, [selectedCardId, canPlayCard])

  const [pendingAttachSlot, setPendingAttachSlot] = useState<{ zone: Zone; index: number } | null>(null)

  const highlightZones = useMemo<Zone[]>(() => {
    const zones = new Set<Zone>()
    for (const slot of validSlots) {
      const zone = slot.replace(/_\d+$/, '') as Zone
      zones.add(zone)
    }
    if (pendingAttachSlot) zones.delete('support')
    return [...zones]
  }, [validSlots, pendingAttachSlot])

  const attachTargetIds = useMemo<Set<string>>(() => {
    if (!pendingAttachSlot || !selectedCardId) return new Set()
    const action = canPlayCard(selectedCardId)
    return new Set(action?.targets ?? [])
  }, [pendingAttachSlot, selectedCardId, canPlayCard])

  const handleCardSelect = useCallback((instanceId: string) => {
    const next = selectedCardId === instanceId ? null : instanceId
    setSelectedCardId(next)
    clearAttackSelection()
    setPendingAttachSlot(null)
  }, [selectedCardId, clearAttackSelection])

  const [pendingReplace, setPendingReplace] = useState<{
    cardInstanceId: string; zone: Zone; index: number; existingCardName: string
    isAttachment: boolean
  } | null>(null)

  const [pendingDeploy, setPendingDeploy] = useState<{
    cardInstanceId: string; zone: Zone; index: number; options: string[]
  } | null>(null)

  const triggerPlaceAnimation = useCallback((instanceId: string) => {
    setPlacedInstanceId(instanceId)
    clearTimeout(placedTimerRef.current)
    placedTimerRef.current = setTimeout(() => setPlacedInstanceId(null), 250)
  }, [])

  const handleSlotClick = useCallback(
    (zone: string, index: number) => {
      if (!selectedCardId || !gameState || !myField) return
      if (!validSlots.has(`${zone}_${index}`)) return

      const playAction = canPlayCard(selectedCardId)
      const isAttachment = !!(playAction && playAction.targets.length > 0 && playAction.zones.every((z) => z.startsWith('support')))

      if (zone === 'support') {
        const existing = myField.support[index]
        if (existing) {
          const cardDef = allCards.find((c) => c.card_id === existing.cardID)
          setPendingReplace({
            cardInstanceId: selectedCardId,
            zone: zone as Zone,
            index,
            existingCardName: cardDef?.card_name ?? existing.cardID,
            isAttachment,
          })
          return
        }
      }

      if (isAttachment) {
        setPendingAttachSlot({ zone: zone as Zone, index })
        return
      }

      if (playAction?.choiceOptions && playAction.choiceOptions.length > 0) {
        setPendingDeploy({
          cardInstanceId: selectedCardId,
          zone: zone as Zone,
          index,
          options: playAction.choiceOptions,
        })
        return
      }

      playCard(selectedCardId, { zone: zone as Zone, index })
      triggerPlaceAnimation(selectedCardId)
      setSelectedCardId(null)
    },
    [selectedCardId, validSlots, gameState, myField, playCard, canPlayCard, allCards, triggerPlaceAnimation],
  )

  const handleConfirmReplace = useCallback(() => {
    if (!pendingReplace) return
    const { cardInstanceId, zone, index, isAttachment } = pendingReplace
    setPendingReplace(null)

    if (isAttachment) {
      setPendingAttachSlot({ zone, index })
      return
    }

    const playAction = canPlayCard(cardInstanceId)
    if (playAction?.choiceOptions && playAction.choiceOptions.length > 0) {
      setPendingDeploy({ cardInstanceId, zone, index, options: playAction.choiceOptions })
      return
    }

    playCard(cardInstanceId, { zone, index })
    triggerPlaceAnimation(cardInstanceId)
    setSelectedCardId(null)
  }, [pendingReplace, canPlayCard, playCard, triggerPlaceAnimation])

  const handleChoiceSelect = useCallback(
    (option: string) => {
      if (!pendingDeploy) return
      playCard(
        pendingDeploy.cardInstanceId,
        { zone: pendingDeploy.zone, index: pendingDeploy.index },
        undefined,
        { option },
      )
      triggerPlaceAnimation(pendingDeploy.cardInstanceId)
      setSelectedCardId(null)
      setPendingDeploy(null)
    },
    [pendingDeploy, playCard, triggerPlaceAnimation],
  )

  const handleAttachTargetClick = useCallback(
    (zone: string, index: number) => {
      if (!selectedCardId || !myField || !pendingAttachSlot) return
      if (zone === 'support') return
      const slot = getZoneSlots(myField, zone)[index]
      if (!slot || !attachTargetIds.has(slot.instanceID)) return

      playCard(selectedCardId, pendingAttachSlot, slot.instanceID)
      triggerPlaceAnimation(selectedCardId)
      setSelectedCardId(null)
      setPendingAttachSlot(null)
    },
    [selectedCardId, myField, pendingAttachSlot, attachTargetIds, playCard, triggerPlaceAnimation],
  )

  const handleMyFieldSlotClick = useCallback(
    (zone: string, index: number) => {
      if (currentPhase === 'battle') {
        handleMyFieldClick(zone, index)
      } else if (pendingAttachSlot) {
        handleAttachTargetClick(zone, index)
      } else {
        handleSlotClick(zone, index)
      }
    },
    [currentPhase, handleMyFieldClick, handleSlotClick, pendingAttachSlot, handleAttachTargetClick],
  )

  return {
    selectedCardId,
    setSelectedCardId,
    placedInstanceId,
    validSlots,
    highlightZones,
    pendingAttachSlot,
    setPendingAttachSlot,
    pendingReplace,
    setPendingReplace,
    pendingDeploy,
    setPendingDeploy,
    attachTargetIds,
    handleCardSelect,
    handleMyFieldSlotClick,
    handleConfirmReplace,
    handleChoiceSelect,
  }
}
