import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useBattleField } from '../hooks/useBattleField'
import { useBattleActions } from '../hooks/useBattleActions'
import { useAvailableActions } from '../hooks/useAvailableActions'
import { useBattleAnimations } from '../hooks/useBattleAnimations'
import { useBattleReconnect } from '../hooks/useBattleReconnect'
import { usePlacedCards } from '../hooks/usePlacedCards'
import { useFlippedCards } from '../hooks/useFlippedCards'
import { useAttackSelection } from '../hooks/useAttackSelection'
import { FieldLayout } from './field/FieldLayout'
import { HandArea } from './hand/HandArea'
import { OpponentHand } from './hand/OpponentHand'
import { StampPalette } from './stamps/StampPalette'
import { StampOverlay } from './stamps/StampOverlay'
import { AnimationLayer } from './animations/AnimationLayer'
import { DrawOverlay } from './animations/DrawOverlay'
import { TurnBanner } from './animations/TurnBanner'
import { ScreenShake } from './animations/ScreenShake'
import { BattleStartBanner } from './animations/BattleStartBanner'
import { OpponentDisconnectBanner } from './OpponentDisconnectBanner'
import { GlassDialog, GlassDialogText } from '@/components/GlassDialog'
import { CardDetailOverlay } from '@/components/card/CardDetailOverlay'
import { useCardStore } from '@/stores/cardStore'
import { getZoneSlots } from '@/lib/battle/fieldUtils'
import { useBattleStore } from '@/stores/battleStore'
import { wsClient } from '@/lib/ws'
import type { GamePhase } from '@kenyamaneko/overload-party-gamedata/constants'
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
    currentGameId,
    isMyTurn,
    currentPhase,
    myField,
    opponentField,
    myHand,
    myBudget,
    myInsight,
    opponentBudget,
    opponentInsight,
    currentTurn,
    myRepoCount,
    myTrashCount,
    opponentRepoCount,
    opponentTrashCount,
    opponentHandCount,
  } = useBattleField()

  const phaseLabels: Record<string, string> = {
    draw: t('phase.draw'),
    main: t('phase.main'),
    battle: t('phase.battle'),
    end: t('phase.end'),
  }

  /** Phase progression order for the dot indicator */
  const PHASE_ORDER: GamePhase[] = ['draw', 'main', 'battle', 'end']
  const currentPhaseIdx = PHASE_ORDER.indexOf(currentPhase as GamePhase)

  const { playCard, attack, endPhase, forfeit } = useBattleActions()
  const { actions, canAttackWith, canPlayCard, canEndPhase, isActionable } = useAvailableActions()
  const { isAnimating, currentAction, events, shaking, hitIds, dyingIds, battleStart, turnBanner, drawInfo, deployPreview } = useBattleAnimations()
  const allCards = useCardStore((s) => s.allCards)

  // Actionable hand card IDs (cards that have at least one available action)
  const actionableHandIds = useMemo<Set<string>>(() => {
    if (!isMyTurn || isAnimating) return new Set()
    const ids = new Set<string>()
    for (const card of myHand) {
      if (isActionable(card.instanceId)) ids.add(card.instanceId)
    }
    return ids
  }, [isMyTurn, isAnimating, myHand, isActionable])

  // Card detail modal state (shown on long-press)
  const [detailCardId, setDetailCardId] = useState<string | null>(null)

  const handleCardLongPress = useCallback((instanceId: string) => {
    const card = myHand.find((c) => c.instanceId === instanceId)
    if (card) setDetailCardId(card.cardId)
  }, [myHand])

  const handleFieldCardLongPress = useCallback((cardId: string) => {
    setDetailCardId(cardId)
  }, [])
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)

  const handleSendStamp = useCallback((stampNo: number) => {
    if (!currentGameId) return
    wsClient.sendStamp(currentGameId, stampNo)
  }, [currentGameId])

  const { isReconnecting, reconnectAttempt } = useBattleReconnect(currentGameId, selectedDeckId)

  // Detect newly placed cards for both fields
  const opponentPlacedIds = usePlacedCards(opponentField)
  const myAutoPlacedIds = usePlacedCards(myField)

  // Detect support cards flipped from face-down to face-up
  const opponentFlippedIds = useFlippedCards(opponentField)
  const myFlippedIds = useFlippedCards(myField)

  // サーバーの available_actions を元に攻撃可能なカードの instanceId セットを算出
  const attackableIds = useMemo<Set<string>>(() => {
    if (currentPhase !== 'battle' || !isMyTurn || isAnimating) return new Set()
    const ids = new Set<string>()
    for (const a of actions) {
      if (a.type === 'attack') ids.add(a.source_instance_id)
    }
    return ids
  }, [currentPhase, isMyTurn, isAnimating, actions])

  const {
    selectedAttackerId,
    attackTargetIds,
    handleMyFieldClick,
    handleOpponentFieldClick,
    clearAttackSelection,
  } = useAttackSelection({
    currentPhase,
    currentTurn,
    isMyTurn,
    isAnimating,
    myField,
    opponentField,
    attackableIds,
    canAttackWith,
    attack,
  })

  // メインフェーズでバトルフェーズをスキップする場合のフラグ。
  // "ターン終了" を押した際に main → battle → end と2回 endPhase を自動送信するために使用。
  const [skipBattle, setSkipBattle] = useState(false)

  useEffect(() => {
    if (skipBattle && currentPhase === 'battle' && isMyTurn) {
      setSkipBattle(false)
      endPhase()
    }
  }, [skipBattle, currentPhase, isMyTurn, endPhase])

  // Banner display is now driven entirely by the action queue
  // (battle_start / turn_start from useBattleAnimations)

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [placedInstanceId, setPlacedInstanceId] = useState<string | null>(null)
  const placedTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Determine valid deploy slots from server's available_actions
  // Server sends valid_zones as "frontend_0", "backend_1", etc.
  const validSlots = useMemo<Set<string>>(() => {
    if (!selectedCardId) return new Set()
    const playAction = canPlayCard(selectedCardId)
    if (!playAction) return new Set()
    return new Set(playAction.zones)
  }, [selectedCardId, canPlayCard])

  // Attachment: fixed-order 2-step (1. support slot → 2. target resource)
  const [pendingAttachSlot, setPendingAttachSlot] = useState<{ zone: Zone; index: number } | null>(null)

  // Extract zone names for FieldLayout highlight
  // Step 1: support slots highlight. Step 2 (slot selected): support highlight stops.
  const highlightZones = useMemo<Zone[]>(() => {
    const zones = new Set<Zone>()
    for (const slot of validSlots) {
      const zone = slot.replace(/_\d+$/, '') as Zone
      zones.add(zone)
    }
    if (pendingAttachSlot) zones.delete('support')
    return [...zones]
  }, [validSlots, pendingAttachSlot])

  // Attachment target IDs (shown only after slot is selected)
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

  // Support replacement confirmation dialog state
  const [pendingReplace, setPendingReplace] = useState<{
    cardInstanceId: string; zone: Zone; index: number; existingCardName: string
    isAttachment: boolean
  } | null>(null)

  // Deploy choice dialog state (for cards with choice_options like cache cards)
  const [pendingDeploy, setPendingDeploy] = useState<{
    cardInstanceId: string; zone: Zone; index: number; options: string[]
  } | null>(null)

  // Deploy: place a card from hand onto the field
  // Server's valid_zones ensures the zone is valid; occupied support slots trigger a confirmation dialog
  const handleSlotClick = useCallback(
    (zone: string, index: number) => {
      if (!selectedCardId || !gameState || !myField) return
      if (!validSlots.has(`${zone}_${index}`)) return

      const playAction = canPlayCard(selectedCardId)
      const isAttachment = !!(playAction && playAction.targets.length > 0 && playAction.zones.every((z) => z.startsWith('support')))

      // Check if deploying to an occupied support slot — show replacement confirmation
      if (zone === 'support') {
        const existing = myField.support[index]
        if (existing) {
          const cardDef = allCards.find((c) => c.card_id === existing.cardId)
          setPendingReplace({
            cardInstanceId: selectedCardId,
            zone: zone as Zone,
            index,
            existingCardName: cardDef?.card_name ?? existing.cardId,
            isAttachment,
          })
          return
        }
      }

      // Attachment: step 1 — select support slot, then move to target selection
      if (isAttachment) {
        setPendingAttachSlot({ zone: zone as Zone, index })
        return
      }

      // Check if this card requires a deploy choice
      if (playAction?.choiceOptions && playAction.choiceOptions.length > 0) {
        setPendingDeploy({
          cardInstanceId: selectedCardId,
          zone: zone as Zone,
          index,
          options: playAction.choiceOptions,
        })
        return
      }

      // Send action to server
      playCard(selectedCardId, { zone: zone as Zone, index })

      // Trigger placement animation
      setPlacedInstanceId(selectedCardId)
      clearTimeout(placedTimerRef.current)
      placedTimerRef.current = setTimeout(() => setPlacedInstanceId(null), 250)

      setSelectedCardId(null)
    },
    [selectedCardId, validSlots, gameState, myField, playCard, canPlayCard, allCards],
  )

  // Confirm support replacement — proceed with the original deploy flow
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
    setPlacedInstanceId(cardInstanceId)
    clearTimeout(placedTimerRef.current)
    placedTimerRef.current = setTimeout(() => setPlacedInstanceId(null), 250)
    setSelectedCardId(null)
  }, [pendingReplace, canPlayCard, playCard])

  const handleChoiceSelect = useCallback(
    (option: string) => {
      if (!pendingDeploy) return

      playCard(
        pendingDeploy.cardInstanceId,
        { zone: pendingDeploy.zone, index: pendingDeploy.index },
        undefined,
        { option },
      )

      setPlacedInstanceId(pendingDeploy.cardInstanceId)
      clearTimeout(placedTimerRef.current)
      placedTimerRef.current = setTimeout(() => setPlacedInstanceId(null), 250)

      setSelectedCardId(null)
      setPendingDeploy(null)
    },
    [pendingDeploy, playCard],
  )

  // Attachment step 2: click a target resource to complete
  const handleAttachTargetClick = useCallback(
    (zone: string, index: number) => {
      if (!selectedCardId || !myField || !pendingAttachSlot) return
      if (zone === 'support') return
      const slot = getZoneSlots(myField, zone)[index]
      if (!slot || !attachTargetIds.has(slot.instanceId)) return

      playCard(selectedCardId, pendingAttachSlot, slot.instanceId)

      setPlacedInstanceId(selectedCardId)
      clearTimeout(placedTimerRef.current)
      placedTimerRef.current = setTimeout(() => setPlacedInstanceId(null), 250)

      setSelectedCardId(null)
      setPendingAttachSlot(null)
    },
    [selectedCardId, myField, pendingAttachSlot, attachTargetIds, playCard],
  )

  // Combined click handler for my field: deploy (main phase) or attack selection (battle phase)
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

  // In-battle settings menu & surrender dialog
  const [showBattleMenu, setShowBattleMenu] = useState(false)
  const [showSurrenderDialog, setShowSurrenderDialog] = useState(false)

  const handleSurrender = useCallback(() => {
    setShowSurrenderDialog(false)
    setShowBattleMenu(false)
    forfeit()
  }, [forfeit])

  // "ターン終了" ボタンは確認ダイアログを経由して skipBattle フラグを立てる
  const [showSkipDialog, setShowSkipDialog] = useState(false)

  const handleEndTurn = useCallback(() => {
    setShowSkipDialog(true)
  }, [])

  const handleConfirmSkip = useCallback(() => {
    setShowSkipDialog(false)
    setSkipBattle(true)
    endPhase()
  }, [endPhase])

  // 背景タップで全選択状態をリセット
  const handleBackgroundClick = useCallback(() => {
    setSelectedCardId(null)
    clearAttackSelection()
    setPendingAttachSlot(null)
    setPendingReplace(null)
  }, [clearAttackSelection])

  if (!gameState) {
    return (
      <div className="h-full flex items-center justify-center" style={{ background: 'var(--color-battle-bg-loading)' }}>
        <p style={{ color: 'rgba(0,200,255,0.4)', fontFamily: 'monospace', letterSpacing: '2px', fontSize: 'calc(var(--gw) * 0.035)' }}>
          {t('field.loading')}
        </p>
      </div>
    )
  }

  // Compute selected attacker's highlight set for my field
  const myFieldSelectedIds = selectedAttackerId ? new Set([selectedAttackerId]) : undefined

  // Card definitions for overlay rendering
  const deployPreviewCard = deployPreview ? allCards.find((c) => c.card_id === deployPreview.cardId) ?? null : null
  const detailCard = detailCardId != null ? allCards.find((c) => c.card_id === detailCardId) ?? null : null

  return (
    <ScreenShake active={shaking}>
      <div className="h-full flex flex-col overflow-hidden relative" style={{ background: 'var(--color-battle-bg)' }} onClick={handleBackgroundClick}>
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
              insight={opponentInsight}
              attackableIds={attackTargetIds}
              onSlotClick={handleOpponentFieldClick}
              onCardLongPress={handleFieldCardLongPress}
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
            borderTop: '1px solid var(--color-battle-separator)',
            borderBottom: '1px solid var(--color-battle-separator)',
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
          {isMyTurn && !isAnimating && canEndPhase && (
            <div className="flex" style={{ gap: 'calc(var(--gw) * 0.015)' }}>
              {currentPhase === 'main' && (
                <>
                  <button
                    onClick={endPhase}
                    className="flex items-center active:scale-95 transition-transform"
                    style={{
                      gap: 'calc(var(--gw) * 0.012)',
                      padding: 'calc(var(--gw) * 0.01) calc(var(--gw) * 0.025)',
                      background: 'var(--color-battle-button-bg)',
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
                      background: 'var(--color-battle-button-bg)',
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
              insight={myInsight}
              stampContent={<StampPalette onSend={handleSendStamp} />}
              highlightZones={highlightZones}
              placedInstanceId={placedInstanceId}
              placedIds={myAutoPlacedIds}
              hitIds={hitIds}
              dyingIds={dyingIds}
              attackableIds={attachTargetIds.size > 0 ? attachTargetIds : attackableIds}
              selectedIds={myFieldSelectedIds}
              selectedSlot={pendingAttachSlot}
              flippingIds={myFlippedIds}
              onSlotClick={handleMyFieldSlotClick}
              onCardLongPress={handleFieldCardLongPress}
            />
          )}
        </div>

        {/* My hand — 14% */}
        <div className="relative z-30" style={{ flex: '14 0 0%' }} onClick={(e) => e.stopPropagation()}>
          <HandArea
            cards={myHand}
            selectedId={selectedCardId}
            actionableIds={actionableHandIds}
            onCardSelect={handleCardSelect}
            onCardLongPress={handleCardLongPress}
          />
          {/* In-battle settings gear button */}
          <button
            onClick={(e) => { e.stopPropagation(); setShowBattleMenu(true) }}
            className="absolute flex items-center justify-center active:scale-90 transition-transform"
            style={{
              left: 'calc(var(--gw) * 0.02)',
              bottom: 'calc(var(--gw) * 0.02)',
              width: 'calc(var(--gw) * 0.07)',
              height: 'calc(var(--gw) * 0.07)',
              borderRadius: '50%',
              background: 'rgba(20,24,40,0.7)',
              border: '1px solid rgba(100,181,246,0.2)',
              backdropFilter: 'blur(4px)',
              zIndex: 40,
            }}
            aria-label={t('field.settings')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(180,200,255,0.6)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ width: 'calc(var(--gw) * 0.035)', height: 'calc(var(--gw) * 0.035)' }}
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>

        {/* Opponent disconnect banner */}
        <OpponentDisconnectBanner />

        {/* Reconnecting overlay */}
        {isReconnecting && gameState && (
          <div className="absolute inset-0 z-[80] flex flex-col items-center justify-center bg-black/60">
            <div
              className="animate-spin rounded-full border-2 border-op-primary/30 border-t-op-primary mb-3"
              style={{ width: 'calc(var(--gw) * 0.08)', height: 'calc(var(--gw) * 0.08)' }}
            />
            <p style={{
              fontFamily: "'Noto Sans JP', sans-serif",
              fontWeight: 700,
              color: 'rgba(200,220,255,0.8)',
              fontSize: 'calc(var(--gw) * 0.032)',
            }}>
              {t('field.reconnecting')}
            </p>
            {reconnectAttempt > 0 && (
              <p style={{
                fontFamily: 'monospace',
                color: 'rgba(150,170,200,0.6)',
                fontSize: 'calc(var(--gw) * 0.024)',
                marginTop: 'calc(var(--gw) * 0.01)',
              }}>
                {t('field.reconnectAttempt', { attempt: reconnectAttempt })}
              </p>
            )}
          </div>
        )}

        {/* Stamp overlay */}
        <StampOverlay />

        {/* Animation overlays */}
        {events.length > 0 && <AnimationLayer events={events} />}
        {drawInfo && <DrawOverlay drawCount={drawInfo.count} />}
        {deployPreviewCard && (
          <div className="absolute inset-0 z-[85] pointer-events-none">
            <CardDetailOverlay card={deployPreviewCard} onClose={() => {}} />
          </div>
        )}
        {battleStart && (
          <BattleStartBanner
            myName={battleStart.myName}
            myLevel={battleStart.myLevel}
            opponentName={battleStart.opponentName}
            opponentLevel={battleStart.opponentLevel}
            matchLabel={battleStart.matchType === 'npc' ? t('battleStart.npcBattle') : t('battleStart.pvpMatch')}
          />
        )}
        {turnBanner && (
          <TurnBanner
            key={`${turnBanner.turn}-${turnBanner.isMyTurn}`}
            isMyTurn={turnBanner.isMyTurn}
            turnNumber={turnBanner.turn}
          />
        )}
        {/* Support replacement confirmation dialog */}
        <GlassDialog
          open={!!pendingReplace}
          onClose={() => setPendingReplace(null)}
          accent="blue"
          title={t('field.replaceSupportTitle')}
          actions={[
            { label: t('common:cancel'), variant: 'cancel', onClick: () => setPendingReplace(null) },
            { label: t('field.replaceSupportOk'), variant: 'confirm', onClick: handleConfirmReplace },
          ]}
        >
          <GlassDialogText>
            {t('field.replaceSupportConfirm', { cardName: pendingReplace?.existingCardName ?? '' })}
          </GlassDialogText>
        </GlassDialog>

        {/* Skip battle confirmation dialog */}
        <GlassDialog
          open={showSkipDialog}
          onClose={() => setShowSkipDialog(false)}
          accent="blue"
          title={t('field.skipBattleTitle')}
          actions={[
            { label: t('common:cancel'), variant: 'cancel', onClick: () => setShowSkipDialog(false) },
            { label: t('field.confirmEndTurn'), variant: 'confirm', onClick: handleConfirmSkip },
          ]}
        >
          <GlassDialogText>{t('field.skipBattleConfirm')}</GlassDialogText>
        </GlassDialog>

        {/* Deploy choice dialog (for cache-type cards) */}
        <GlassDialog
          open={!!pendingDeploy}
          onClose={() => setPendingDeploy(null)}
          accent="blue"
          title={t('field.chooseEffect')}
          actions={pendingDeploy?.options.map((opt) => ({
            label: opt,
            variant: 'confirm' as const,
            onClick: () => handleChoiceSelect(opt),
          })) ?? []}
        >
          <GlassDialogText>{t('field.chooseEffectDesc')}</GlassDialogText>
        </GlassDialog>

        {/* In-battle settings menu */}
        <GlassDialog
          open={showBattleMenu}
          onClose={() => setShowBattleMenu(false)}
          accent="blue"
          title={t('field.settings')}
          actions={[
            { label: t('common:cancel'), variant: 'cancel', onClick: () => setShowBattleMenu(false) },
          ]}
        >
          <button
            onClick={() => { setShowBattleMenu(false); setShowSurrenderDialog(true) }}
            className="w-full flex items-center justify-center active:scale-95 transition-transform"
            style={{
              padding: 'calc(var(--gw) * 0.02) calc(var(--gw) * 0.04)',
              background: 'rgba(239,83,80,0.12)',
              border: '1px solid rgba(239,83,80,0.3)',
              borderRadius: 'calc(var(--gw) * 0.015)',
              fontSize: 'calc(var(--gw) * 0.03)',
              fontWeight: 700,
              color: '#ef5350',
              fontFamily: "'Noto Sans JP', sans-serif",
            }}
          >
            {t('field.surrender')}
          </button>
        </GlassDialog>

        {/* Surrender confirmation dialog */}
        <GlassDialog
          open={showSurrenderDialog}
          onClose={() => setShowSurrenderDialog(false)}
          accent="red"
          title={t('field.surrenderTitle')}
          actions={[
            { label: t('common:cancel'), variant: 'cancel', onClick: () => setShowSurrenderDialog(false) },
            { label: t('field.surrender'), variant: 'confirm', onClick: handleSurrender },
          ]}
        >
          <GlassDialogText>{t('field.surrenderConfirm')}</GlassDialogText>
        </GlassDialog>

        {/* Card detail modal (long-press) */}
        {detailCard && (
          <div className="fixed inset-0 z-[90]">
            <CardDetailOverlay card={detailCard} onClose={() => setDetailCardId(null)} />
          </div>
        )}
      </div>
    </ScreenShake>
  )
}
