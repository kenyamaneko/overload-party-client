import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useBattleField } from '../hooks/useBattleField'
import { useBattleActions } from '../hooks/useBattleActions'
import { useAvailableActions } from '../hooks/useAvailableActions'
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
import { TurnBanner } from './animations/TurnBanner'
import { ScreenShake } from './animations/ScreenShake'
import { useCardStore } from '@/stores/cardStore'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'
import { wsClient } from '@/lib/ws'
import type { GamePhase } from '@/generated/constants'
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

  const phaseLabels: Record<string, string> = {
    draw: t('phase.draw'),
    dv_gen: t('phase.dv_gen'),
    main: t('phase.main'),
    battle: t('phase.battle'),
    end: t('phase.end'),
    selecting: t('phase.selecting'),
  }

  /** Phase progression order for the dot indicator */
  const PHASE_ORDER: GamePhase[] = ['draw', 'main', 'battle', 'end']
  const currentPhaseIdx = PHASE_ORDER.indexOf(currentPhase as GamePhase)

  const { playCard, attack, endPhase } = useBattleActions()
  const { actions, canAttackWith, canPlayCard } = useAvailableActions()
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

  // Bug 2 fix: Use server's available_actions to determine attackable cards
  const attackableIds = useMemo<Set<string>>(() => {
    if (currentPhase !== 'battle' || !isMyTurn || isAnimating) return new Set()
    const ids = new Set<string>()
    for (const a of actions) {
      if (a.type === 'attack') ids.add(a.source_instance_id)
    }
    return ids
  }, [currentPhase, isMyTurn, isAnimating, actions])

  // Bug 3: Attack selection state
  const [selectedAttackerId, setSelectedAttackerId] = useState<string | null>(null)
  const [attackTargetIds, setAttackTargetIds] = useState<Set<string>>(new Set())

  // Clear attack selection when phase changes or turn changes
  useEffect(() => {
    setSelectedAttackerId(null)
    setAttackTargetIds(new Set())
  }, [currentPhase, currentTurn, isMyTurn])

  // Bug 1: skipBattle flag — auto-send endPhase when entering battle phase
  const [skipBattle, setSkipBattle] = useState(false)

  useEffect(() => {
    if (skipBattle && currentPhase === 'battle' && isMyTurn) {
      setSkipBattle(false)
      endPhase()
    }
  }, [skipBattle, currentPhase, isMyTurn, endPhase])

  // Turn banner: detect turn changes (skip the initial mount)
  const [turnBanner, setTurnBanner] = useState<{ isMyTurn: boolean; turn: number } | null>(null)
  const prevTurnRef = useRef<{ turn: number; isMyTurn: boolean } | null>(null)

  useEffect(() => {
    if (!gameState || currentPhase === 'selecting') return
    const prev = prevTurnRef.current
    if (prev && (prev.turn !== currentTurn || prev.isMyTurn !== isMyTurn)) {
      setTurnBanner({ isMyTurn, turn: currentTurn })
    }
    prevTurnRef.current = { turn: currentTurn, isMyTurn }
  }, [currentTurn, isMyTurn, gameState, currentPhase])

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [placedInstanceId, setPlacedInstanceId] = useState<string | null>(null)
  const placedTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Determine valid deploy zones from server's available_actions
  const highlightZones = useMemo<Zone[]>(() => {
    if (!selectedCardId) return []
    const playAction = canPlayCard(selectedCardId)
    if (!playAction) return []
    return playAction.zones as Zone[]
  }, [selectedCardId, canPlayCard])

  const handleCardSelect = useCallback((instanceId: string) => {
    setSelectedCardId((prev) => (prev === instanceId ? null : instanceId))
    // Clear attack selection when selecting a hand card
    setSelectedAttackerId(null)
    setAttackTargetIds(new Set())
  }, [])

  // Deploy: place a card from hand onto the field
  // Server's valid_zones already ensures the zone is valid and has empty slots
  const handleSlotClick = useCallback(
    (zone: string, index: number) => {
      if (!selectedCardId || !gameState || !myField) return
      if (!highlightZones.includes(zone as Zone)) return

      // Verify slot is visually empty (server guarantees valid_zones have space,
      // but we check the specific slot index)
      const zoneSlots = zone === 'frontend' ? myField.frontend : zone === 'backend' ? myField.backend : myField.support
      if (zoneSlots[index] != null) return

      // Send action to server
      playCard(selectedCardId, { zone: zone as Zone, index })

      // Trigger placement animation
      setPlacedInstanceId(selectedCardId)
      clearTimeout(placedTimerRef.current)
      placedTimerRef.current = setTimeout(() => setPlacedInstanceId(null), 600)

      setSelectedCardId(null)
    },
    [selectedCardId, highlightZones, gameState, myField, playCard],
  )

  // Bug 3: Handle clicking own field card during battle phase (select attacker)
  const handleMyFieldClick = useCallback(
    (zone: string, index: number) => {
      if (currentPhase !== 'battle' || !isMyTurn || isAnimating || !myField) return

      const zoneSlots = zone === 'frontend' ? myField.frontend : zone === 'backend' ? myField.backend : myField.support
      const slot = zoneSlots[index]
      if (!slot) return

      const instanceId = slot.instanceId
      if (!attackableIds.has(instanceId)) return

      // Toggle: deselect if already selected
      if (selectedAttackerId === instanceId) {
        setSelectedAttackerId(null)
        setAttackTargetIds(new Set())
        return
      }

      // Select attacker and show valid targets
      const targets = canAttackWith(instanceId)
      setSelectedAttackerId(instanceId)
      setAttackTargetIds(new Set(targets))
    },
    [currentPhase, isMyTurn, isAnimating, myField, attackableIds, selectedAttackerId, canAttackWith],
  )

  // Bug 3: Handle clicking opponent field card (select target & execute attack)
  const handleOpponentFieldClick = useCallback(
    (zone: string, index: number) => {
      if (!selectedAttackerId || !opponentField) return

      const zoneSlots = zone === 'frontend' ? opponentField.frontend : zone === 'backend' ? opponentField.backend : opponentField.support
      const slot = zoneSlots[index]
      if (!slot || !attackTargetIds.has(slot.instanceId)) return

      // Execute attack
      attack(selectedAttackerId, slot.instanceId)
      setSelectedAttackerId(null)
      setAttackTargetIds(new Set())
    },
    [selectedAttackerId, attackTargetIds, opponentField, attack],
  )

  // Combined click handler for my field: deploy (main phase) or attack selection (battle phase)
  const handleMyFieldSlotClick = useCallback(
    (zone: string, index: number) => {
      if (currentPhase === 'battle') {
        handleMyFieldClick(zone, index)
      } else {
        handleSlotClick(zone, index)
      }
    },
    [currentPhase, handleMyFieldClick, handleSlotClick],
  )

  // Bug 1: "End Turn" with confirmation dialog and skipBattle flag
  const handleEndTurn = useCallback(() => {
    if (!window.confirm(t('field.skipBattleConfirm'))) return
    setSkipBattle(true)
    endPhase()
  }, [endPhase, t])

  // Deselect on background tap
  const handleBackgroundClick = useCallback(() => {
    setSelectedCardId(null)
    setSelectedAttackerId(null)
    setAttackTargetIds(new Set())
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

  // Compute selected attacker's highlight set for my field
  const myFieldSelectedIds = selectedAttackerId ? new Set([selectedAttackerId]) : undefined

  return (
    <ScreenShake active={shaking}>
      <div className="h-full flex flex-col overflow-hidden relative" style={{ background: '#1a1c28' }} onClick={handleBackgroundClick}>
        {/* Nebula background layer 1 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse 60% 40% at 25% 20%, rgba(100,160,255,0.08) 0%, transparent 70%),
              radial-gradient(ellipse 50% 50% at 75% 25%, rgba(160,120,255,0.06) 0%, transparent 65%),
              radial-gradient(ellipse 70% 35% at 50% 50%, rgba(60,80,120,0.1) 0%, transparent 60%),
              radial-gradient(ellipse 55% 45% at 30% 75%, rgba(80,180,200,0.05) 0%, transparent 65%),
              radial-gradient(ellipse 60% 40% at 80% 80%, rgba(140,100,220,0.05) 0%, transparent 70%)
            `,
            animation: 'nebula-drift 20s ease-in-out infinite alternate',
          }}
        />
        {/* Nebula background layer 2 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse 40% 60% at 60% 35%, rgba(100,180,255,0.05) 0%, transparent 65%),
              radial-gradient(ellipse 45% 35% at 15% 55%, rgba(180,140,255,0.04) 0%, transparent 60%),
              radial-gradient(ellipse 50% 40% at 85% 50%, rgba(80,200,180,0.04) 0%, transparent 65%)
            `,
            animation: 'nebula-drift2 25s ease-in-out infinite alternate',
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
              attackableIds={attackTargetIds}
              onSlotClick={handleOpponentFieldClick}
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
            borderTop: '1px solid rgba(53,55,80,0.6)',
            borderBottom: '1px solid rgba(53,55,80,0.6)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Phase indicator: turn + phase name + dots */}
          <div className="flex items-center" style={{ gap: 'calc(var(--gw) * 0.02)' }}>
            <span className="font-bold" style={{ color: 'var(--color-op-accent)', fontSize: 'calc(var(--gw) * 0.024)', letterSpacing: 1 }}>
              T{String(currentTurn).padStart(2, '0')}
            </span>
            <div style={{ width: 1, height: 'calc(var(--gw) * 0.035)', background: 'rgba(53,55,80,0.8)' }} />
            <span className="font-bold" style={{ fontFamily: "'Noto Sans JP', sans-serif", color: '#fff', fontSize: 'calc(var(--gw) * 0.028)' }}>
              {isAnimating && currentAction
                ? `OPP: ${currentAction.action_type.replace('_', ' ')}`
                : currentPhase ? phaseLabels[currentPhase] ?? currentPhase : '-'
              }
            </span>
            {/* Phase dots */}
            <div className="flex" style={{ gap: 'calc(var(--gw) * 0.008)', marginLeft: 'calc(var(--gw) * 0.01)' }}>
              {PHASE_ORDER.map((phase, i) => (
                <div
                  key={phase}
                  style={{
                    width: 'calc(var(--gw) * 0.02)',
                    height: 'calc(var(--gw) * 0.01)',
                    borderRadius: 2,
                    background: i === currentPhaseIdx
                      ? 'var(--color-op-accent)'
                      : i < currentPhaseIdx
                        ? 'rgba(100,181,246,0.3)'
                        : 'rgba(53,55,80,0.8)',
                    boxShadow: i === currentPhaseIdx ? '0 0 6px rgba(100,180,255,0.3)' : undefined,
                    transition: 'all 0.3s ease',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Phase action buttons */}
          {isMyTurn && !isAnimating && (
            <div className="flex" style={{ gap: 'calc(var(--gw) * 0.015)' }}>
              {currentPhase === 'main' && (
                <>
                  <button
                    onClick={endPhase}
                    className="flex items-center active:scale-95 transition-transform"
                    style={{
                      gap: 'calc(var(--gw) * 0.012)',
                      padding: 'calc(var(--gw) * 0.01) calc(var(--gw) * 0.025)',
                      background: '#222432',
                      border: '1px solid rgba(239,83,80,0.35)',
                      borderRadius: 'calc(var(--gw) * 0.012)',
                      fontSize: 'calc(var(--gw) * 0.025)',
                    }}
                  >
                    <span>⚔️</span>
                    <span style={{ fontFamily: "'Noto Sans JP', sans-serif", fontWeight: 700, color: '#ef5350' }}>
                      {t('field.toBattle')}
                    </span>
                  </button>
                  <button
                    onClick={handleEndTurn}
                    className="flex items-center active:scale-95 transition-transform"
                    style={{
                      gap: 'calc(var(--gw) * 0.012)',
                      padding: 'calc(var(--gw) * 0.01) calc(var(--gw) * 0.025)',
                      background: '#222432',
                      border: '1px solid rgba(100,181,246,0.25)',
                      borderRadius: 'calc(var(--gw) * 0.012)',
                      fontSize: 'calc(var(--gw) * 0.025)',
                    }}
                  >
                    <span>⏭</span>
                    <span style={{ fontFamily: "'Noto Sans JP', sans-serif", fontWeight: 700, color: 'var(--color-op-accent)' }}>
                      {t('field.endTurn')}
                    </span>
                  </button>
                </>
              )}
              {(currentPhase === 'battle' || currentPhase === 'draw' || currentPhase === 'end') && (
                <button
                  onClick={endPhase}
                  className="flex items-center active:scale-95 transition-transform"
                  style={{
                    gap: 'calc(var(--gw) * 0.012)',
                    padding: 'calc(var(--gw) * 0.01) calc(var(--gw) * 0.025)',
                    background: '#222432',
                    border: '1px solid rgba(100,181,246,0.25)',
                    borderRadius: 'calc(var(--gw) * 0.012)',
                    fontSize: 'calc(var(--gw) * 0.025)',
                  }}
                >
                  <span>⏭</span>
                  <span style={{ fontFamily: "'Noto Sans JP', sans-serif", fontWeight: 700, color: 'var(--color-op-accent)' }}>
                    {currentPhase === 'battle' ? t('field.endTurn') : t('field.endPhase')}
                  </span>
                </button>
              )}
            </div>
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
              selectedIds={myFieldSelectedIds}
              flippingIds={myFlippedIds}
              onSlotClick={handleMyFieldSlotClick}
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
        {turnBanner && (
          <TurnBanner
            key={`${turnBanner.turn}-${turnBanner.isMyTurn}`}
            isMyTurn={turnBanner.isMyTurn}
            turnNumber={turnBanner.turn}
          />
        )}
      </div>
    </ScreenShake>
  )
}
