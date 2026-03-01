import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useBattleField } from '../hooks/useBattleField'
import { useBattleActions } from '../hooks/useBattleActions'
import { useBattleAnimations } from '../hooks/useBattleAnimations'
import { usePlacedCards } from '../hooks/usePlacedCards'
import { useFlippedCards } from '../hooks/useFlippedCards'
import { useDrawAnimation } from '../hooks/useDrawAnimation'
import { FieldLayout } from './field/FieldLayout'
import { HandArea } from './hand/HandArea'
import { OpponentHand } from './hand/OpponentHand'
import { StampPalette } from './stamps/StampPalette'
import { SelectingPhase } from './SelectingPhase'
import { AnimationLayer } from './animations/AnimationLayer'
import { DrawOverlay } from './animations/DrawOverlay'
import { ScreenShake } from './animations/ScreenShake'
import { Button } from '@/components'
import { useCardStore } from '@/stores/cardStore'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'
import { wsClient } from '@/lib/ws'
import type { GamePhase } from '@/generated/constants'
import { isFrontendEligible, isBackendEligible, isSupportType, isAttachmentType } from '@/generated/constants'
import type { Zone } from '@/types/game'

/**
 * Area ratios (total = 100):
 *   Opponent hand:   9%
 *   Opponent field: 35%
 *   Center area:     7%
 *   My field:       35%
 *   My hand:        14%
 */

export function BattleFieldPage() {
  const { t } = useTranslation('battle')

  const phaseLabels = {
    draw: t('phase.draw'),
    dv_gen: t('phase.dv_gen'),
    main: t('phase.main'),
    battle: t('phase.battle'),
    end: t('phase.end'),
    selecting: t('phase.selecting'),
  } satisfies Record<GamePhase, string>

  const {
    gameState,
    isMyTurn,
    currentPhase,
    myField,
    opponentField,
    myHand,
    myBudget,
    myDV,
    opponentBudget,
    opponentDV,
    currentTurn,
    myRepoCount,
    myTrashCount,
    opponentRepoCount,
    opponentTrashCount,
    opponentHandCount,
  } = useBattleField()

  const { playCard, endPhase } = useBattleActions()
  const { isAnimating, currentAction, events, shaking, hitIds, dyingIds } = useBattleAnimations()
  const allCards = useCardStore((s) => s.allCards)
  const currentGameId = useGameStore((s) => s.currentGameId)
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)

  // Send game_enter when entering battle
  useEffect(() => {
    if (currentGameId && selectedDeckId) {
      wsClient.sendGameEnter(currentGameId, selectedDeckId)
    }
  }, [currentGameId, selectedDeckId])

  // Detect newly placed cards for both fields
  const opponentPlacedIds = usePlacedCards(opponentField)
  const myAutoPlacedIds = usePlacedCards(myField)

  // Detect support cards flipped from face-down to face-up
  const opponentFlippedIds = useFlippedCards(opponentField)
  const myFlippedIds = useFlippedCards(myField)

  // Detect card draws
  const { isDrawing, drawCount } = useDrawAnimation(myHand.length)

  // Compute attackable card IDs: battle phase, my turn, hasAttacked === false
  const attackableIds = useMemo<Set<string>>(() => {
    if (currentPhase !== 'battle' || !isMyTurn || isAnimating || !myField) return new Set()
    const ids = new Set<string>()
    for (const slot of [...myField.frontend, ...myField.backend]) {
      if (slot && !slot.hasAttacked) ids.add(slot.instanceId)
    }
    return ids
  }, [currentPhase, isMyTurn, isAnimating, myField])

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [placedInstanceId, setPlacedInstanceId] = useState<string | null>(null)
  const placedTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Determine valid deploy zones based on the selected card's type
  const highlightZones = useMemo<Zone[]>(() => {
    if (!selectedCardId) return []
    const handCard = myHand.find((c) => c.instanceId === selectedCardId)
    if (!handCard) return []
    const def = allCards.find((c) => c.card_no === handCard.cardId)
    if (!def) {
      return ['frontend', 'backend', 'support']
    }
    const zones: Zone[] = []
    if (isFrontendEligible(def.card_type)) zones.push('frontend')
    if (isBackendEligible(def.card_type)) zones.push('backend')
    if (isSupportType(def.card_type)) zones.push('support')
    return zones
  }, [selectedCardId, myHand, allCards])

  const handleCardSelect = useCallback((instanceId: string) => {
    setSelectedCardId((prev) => (prev === instanceId ? null : instanceId))
  }, [])

  const handleSlotClick = useCallback(
    (zone: string, index: number) => {
      if (!selectedCardId || !gameState || !myField) return
      if (!highlightZones.includes(zone as Zone)) return

      // Check the slot is empty
      const zoneSlots = zone === 'frontend' ? myField.frontend : zone === 'backend' ? myField.backend : myField.support
      if (zoneSlots[index] != null) return

      const handCard = myHand.find((c) => c.instanceId === selectedCardId)
      if (!handCard) return

      // Send action to server
      playCard(selectedCardId, { zone: zone as Zone, index })

      // Trigger placement animation
      setPlacedInstanceId(selectedCardId)
      clearTimeout(placedTimerRef.current)
      placedTimerRef.current = setTimeout(() => setPlacedInstanceId(null), 600)

      setSelectedCardId(null)
    },
    [selectedCardId, highlightZones, gameState, myField, myHand, playCard],
  )

  // Deselect on background tap
  const handleBackgroundClick = useCallback(() => {
    setSelectedCardId(null)
  }, [])

  if (!gameState) {
    return (
      <div className="h-full flex items-center justify-center" style={{ background: '#141824' }}>
        <p style={{ color: 'rgba(0,200,255,0.4)', fontFamily: 'monospace', letterSpacing: '2px', fontSize: 'calc(var(--gw) * 0.035)' }}>
          {t('field.loading')}
        </p>
      </div>
    )
  }

  // Selecting phase: show starting resource selection screen
  if (currentPhase === 'selecting') {
    return <SelectingPhase />
  }

  return (
    <ScreenShake active={shaking}>
      <div className="h-full flex flex-col overflow-hidden relative" style={{ background: '#141824' }} onClick={handleBackgroundClick}>
        {/* Grid background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              linear-gradient(rgba(0, 200, 255, 0.06) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 200, 255, 0.06) 1px, transparent 1px)
            `,
            backgroundSize: 'calc(var(--gw) * 0.1) calc(var(--gw) * 0.1)',
          }}
        />

        {/* Opponent hand — 9% */}
        <div className="relative z-10 overflow-visible" style={{ flex: '9 0 0%' }}>
          <OpponentHand count={opponentHandCount} />
        </div>

        {/* Opponent field — 35% */}
        <div className="flex items-center justify-center overflow-hidden relative z-10" style={{ flex: '35 0 0%' }}>
          {opponentField && (
            <FieldLayout
              field={opponentField}
              isOpponent
              placedIds={opponentPlacedIds}
              hitIds={hitIds}
              dyingIds={dyingIds}
              flippingIds={opponentFlippedIds}
              trashCount={opponentTrashCount}
              repoCount={opponentRepoCount}
              label={t('field.opponent')}
              budget={opponentBudget}
              dv={opponentDV}
            />
          )}
        </div>

        {/* Center area — 7% */}
        <div
          className="flex items-center justify-between relative z-20"
          style={{
            flex: '7 0 0%',
            margin: '0 calc(var(--gw) * 0.04)',
            padding: '0 calc(var(--gw) * 0.02)',
            borderTop: '1px solid rgba(0,200,255,0.12)',
            borderBottom: '1px solid rgba(0,200,255,0.12)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div>
            <span className="font-mono" style={{ color: 'rgba(0,200,255,0.4)', fontSize: 'calc(var(--gw) * 0.038)' }}>
              T{currentTurn}{' '}
            </span>
            <span
              className={`font-bold ${isMyTurn && !isAnimating ? 'text-op-success' : 'text-op-error'}`}
              style={{ fontSize: 'calc(var(--gw) * 0.038)' }}
            >
              {isAnimating && currentAction
                ? `OPP: ${currentAction.action_type.replace('_', ' ')}`
                : currentPhase ? phaseLabels[currentPhase as GamePhase] ?? currentPhase : '-'
              }
            </span>
          </div>
          {isMyTurn && !isAnimating && (
            <Button
              size="sm"
              onClick={endPhase}
              className="!px-[calc(var(--gw)*0.03)] !py-[calc(var(--gw)*0.012)] !text-[calc(var(--gw)*0.032)]"
            >
              {currentPhase === 'main'
                ? t('field.toBattle')
                : currentPhase === 'battle'
                  ? t('field.endTurn')
                  : t('field.endPhase')}
            </Button>
          )}
        </div>

        {/* My field — 35% */}
        <div
          className="flex items-center justify-center overflow-hidden relative z-10"
          style={{ flex: '35 0 0%' }}
          onClick={(e) => e.stopPropagation()}
        >
          {myField && (
            <FieldLayout
              field={myField}
              trashCount={myTrashCount}
              repoCount={myRepoCount}
              label={t('field.you')}
              budget={myBudget}
              dv={myDV}
              stampContent={<StampPalette onSend={(no) => console.log(`Stamp: ${no}`)} />}
              highlightZones={highlightZones}
              placedInstanceId={placedInstanceId}
              placedIds={myAutoPlacedIds}
              hitIds={hitIds}
              dyingIds={dyingIds}
              attackableIds={attackableIds}
              flippingIds={myFlippedIds}
              onSlotClick={handleSlotClick}
            />
          )}
        </div>

        {/* My hand — 14% */}
        <div className="relative z-30" style={{ flex: '14 0 0%' }} onClick={(e) => e.stopPropagation()}>
          <HandArea
            cards={myHand}
            selectedId={selectedCardId}
            onCardSelect={handleCardSelect}
          />
        </div>

        {/* Animation overlays */}
        {events.length > 0 && <AnimationLayer events={events} />}
        {isDrawing && <DrawOverlay drawCount={drawCount} />}
      </div>
    </ScreenShake>
  )
}
