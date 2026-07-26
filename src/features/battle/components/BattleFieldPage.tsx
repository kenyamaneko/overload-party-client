import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useBattleField } from '../hooks/useBattleField'
import { useBattleActions } from '../hooks/useBattleActions'
import { useAvailableActions } from '../hooks/useAvailableActions'
import { useBattleAnimations } from '../hooks/useBattleAnimations'
import { useBattleReconnect } from '../hooks/useBattleReconnect'
import { usePlacedCards } from '../hooks/usePlacedCards'
import { useFlippedCards } from '../hooks/useFlippedCards'
import { useAttackSelection } from '../hooks/useAttackSelection'
import { useDeployFlow } from '../hooks/useDeployFlow'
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
import { CardEffectModal } from '@/components/card/CardEffectModal'
import { CardSVG } from '@/components/card/CardSVG'
import { toCardSVGData } from '@/components/card/cardUtils'
import { useCardStore } from '@/stores/cardStore'
import { useBattleStore } from '@/stores/battleStore'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import type { GamePhase } from '@kenyamaneko/overload-party-game-logic-constants'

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
  const { isAnimating, currentAction, events, isShaking, hitIds, dyingIds, battleStart, turnBanner, drawInfo, deployPreview } = useBattleAnimations()
  const allCards = useCardStore((s) => s.allCards)

  // アクション実行可能な手札カード ID（1つ以上の利用可能アクションを持つカード）
  const actionableHandIds = useMemo<Set<string>>(() => {
    if (!isMyTurn || isAnimating) return new Set()
    const ids = new Set<string>()
    for (const card of myHand) {
      if (isActionable(card.instanceID)) ids.add(card.instanceID)
    }
    return ids
  }, [isMyTurn, isAnimating, myHand, isActionable])

  // カード詳細モーダルの状態（長押しで表示）
  const [detailCardId, setDetailCardId] = useState<string | null>(null)

  const handleCardLongPress = useCallback((instanceId: string) => {
    const card = myHand.find((c) => c.instanceID === instanceId)
    if (card) setDetailCardId(card.cardID)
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
  const isServerShuttingDown = useGameStore((s) => s.isServerShuttingDown)

  // 両フィールドの新規配置カードを検出
  const opponentPlacedIds = usePlacedCards(opponentField)
  const myAutoPlacedIds = usePlacedCards(myField)

  // Detect support cards flipped from face-down to face-up
  const opponentFlippedIds = useFlippedCards(opponentField)
  const myFlippedIds = useFlippedCards(myField)

  // サーバーの availableActions を元に攻撃可能なカードの instanceID セットを算出
  const attackableIds = useMemo<Set<string>>(() => {
    if (currentPhase !== 'battle' || !isMyTurn || isAnimating) return new Set()
    const ids = new Set<string>()
    for (const a of actions) {
      if (a.type === 'attack' && a.sourceInstanceID !== undefined) ids.add(a.sourceInstanceID)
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

  // "ターン終了" を押した際に main → battle → end と2回 endPhase を自動送信するためのフラグ。
  // 描画には使わないため state ではなく ref を用いて再レンダリングを防ぐ。
  const skipBattleRef = useRef(false)

  useEffect(() => {
    if (skipBattleRef.current && currentPhase === 'battle' && isMyTurn) {
      skipBattleRef.current = false
      endPhase()
    }
  }, [currentPhase, isMyTurn, endPhase])

  // Banner display is now driven entirely by the action queue
  // (battle_start / turn_start from useBattleAnimations)

  const {
    selectedCardId, setSelectedCardId,
    placedInstanceId,
    highlightZones,
    pendingAttachSlot, setPendingAttachSlot,
    pendingReplace, setPendingReplace,
    pendingDeploy, setPendingDeploy,
    attachTargetIds,
    handleCardSelect,
    handleMyFieldSlotClick,
    handleConfirmReplace,
    handleChoiceSelect,
  } = useDeployFlow({
    gameState,
    myField,
    currentPhase,
    canPlayCard,
    playCard,
    allCards,
    clearAttackSelection,
    handleMyFieldClick,
  })

  // In-battle settings menu & surrender dialog
  const [isBattleMenuVisible, setIsBattleMenuVisible] = useState(false)
  const [isSurrenderDialogVisible, setIsSurrenderDialogVisible] = useState(false)

  const handleSurrender = useCallback(() => {
    setIsSurrenderDialogVisible(false)
    setIsBattleMenuVisible(false)
    forfeit()
  }, [forfeit])

  // "ターン終了" ボタンは確認ダイアログを経由して skipBattle フラグを立てる
  const [isSkipDialogVisible, setIsSkipDialogVisible] = useState(false)

  const handleEndTurn = useCallback(() => {
    setIsSkipDialogVisible(true)
  }, [])

  const handleConfirmSkip = useCallback(() => {
    setIsSkipDialogVisible(false)
    skipBattleRef.current = true
    endPhase()
  }, [endPhase])

  // 背景タップで全選択状態をリセット
  const handleBackgroundClick = useCallback(() => {
    setSelectedCardId(null)
    clearAttackSelection()
    setPendingAttachSlot(null)
    setPendingReplace(null)
    setPendingDeploy(null)
  }, [clearAttackSelection, setSelectedCardId, setPendingAttachSlot, setPendingReplace, setPendingDeploy])

  if (!gameState) {
    return (
      <div className="h-full flex items-center justify-center" style={{ background: 'var(--color-battle-bg-loading)' }}>
        <p className="font-mono tracking-widest text-[rgba(0,200,255,0.4)]" style={{ fontSize: 'calc(var(--gw) * 0.035)' }}>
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
    <ScreenShake isActive={isShaking}>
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
                    className="relative clip-xs flex items-center active:scale-95 transition-transform"
                    style={{
                      gap: 'calc(var(--gw) * 0.012)',
                      padding: 'calc(var(--gw) * 0.01) calc(var(--gw) * 0.025)',
                      background: 'var(--color-battle-button-bg)',
                      fontSize: 'calc(var(--gw) * 0.025)',
                    }}
                  >
                    <div className="absolute inset-0 clip-xs border border-[rgba(239,83,80,0.35)] pointer-events-none" />
                    <span>⚔️</span>
                    <span style={{ fontFamily: "'Noto Sans JP', sans-serif", fontWeight: 700, color: '#ef5350' }}>
                      {t('field.toBattle')}
                    </span>
                  </button>
                  <button
                    onClick={handleEndTurn}
                    className="relative clip-xs flex items-center active:scale-95 transition-transform"
                    style={{
                      gap: 'calc(var(--gw) * 0.012)',
                      padding: 'calc(var(--gw) * 0.01) calc(var(--gw) * 0.025)',
                      background: 'var(--color-battle-button-bg)',
                      fontSize: 'calc(var(--gw) * 0.025)',
                    }}
                  >
                    <div className="absolute inset-0 clip-xs border border-[rgba(100,181,246,0.25)] pointer-events-none" />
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
                  className="relative clip-xs flex items-center active:scale-95 transition-transform bg-[#222432]"
                  style={{
                    gap: 'calc(var(--gw) * 0.012)',
                    padding: 'calc(var(--gw) * 0.01) calc(var(--gw) * 0.025)',
                    fontSize: 'calc(var(--gw) * 0.025)',
                  }}
                >
                  <div className="absolute inset-0 clip-xs border border-[rgba(100,181,246,0.25)] pointer-events-none" />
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
            onClick={(e) => { e.stopPropagation(); setIsBattleMenuVisible(true) }}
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
        {/* サーバー終了通知を受け取った直後は再接続を試みても成功しないため、通常の再接続表示は出さない。 */}
        {isReconnecting && gameState && !isServerShuttingDown && (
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
          <div className="absolute inset-0 z-[85] pointer-events-none flex items-center justify-center">
            <div className="w-[60%] max-w-[240px]">
              <CardSVG card={toCardSVGData(deployPreviewCard)} width={240} />
            </div>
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
          isOpen={!!pendingReplace}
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
          isOpen={isSkipDialogVisible}
          onClose={() => setIsSkipDialogVisible(false)}
          accent="blue"
          title={t('field.skipBattleTitle')}
          actions={[
            { label: t('common:cancel'), variant: 'cancel', onClick: () => setIsSkipDialogVisible(false) },
            { label: t('field.confirmEndTurn'), variant: 'confirm', onClick: handleConfirmSkip },
          ]}
        >
          <GlassDialogText>{t('field.skipBattleConfirm')}</GlassDialogText>
        </GlassDialog>

        {/* Deploy choice dialog (for cache-type cards) */}
        <GlassDialog
          isOpen={!!pendingDeploy}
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
          isOpen={isBattleMenuVisible}
          onClose={() => setIsBattleMenuVisible(false)}
          accent="blue"
          title={t('field.settings')}
          actions={[
            { label: t('common:cancel'), variant: 'cancel', onClick: () => setIsBattleMenuVisible(false) },
          ]}
        >
          <button
            onClick={() => { setIsBattleMenuVisible(false); setIsSurrenderDialogVisible(true) }}
            className="relative clip-sm w-full flex items-center justify-center active:scale-95 transition-transform bg-[rgba(239,83,80,0.12)] font-bold text-[#ef5350]"
            style={{
              padding: 'calc(var(--gw) * 0.02) calc(var(--gw) * 0.04)',
              fontSize: 'calc(var(--gw) * 0.03)',
              fontFamily: "'Noto Sans JP', sans-serif",
            }}
          >
            <div className="absolute inset-0 clip-sm border border-[rgba(239,83,80,0.3)] pointer-events-none" />
            {t('field.surrender')}
          </button>
        </GlassDialog>

        {/* Surrender confirmation dialog */}
        <GlassDialog
          isOpen={isSurrenderDialogVisible}
          onClose={() => setIsSurrenderDialogVisible(false)}
          accent="red"
          title={t('field.surrenderTitle')}
          actions={[
            { label: t('common:cancel'), variant: 'cancel', onClick: () => setIsSurrenderDialogVisible(false) },
            { label: t('field.surrender'), variant: 'confirm', onClick: handleSurrender },
          ]}
        >
          <GlassDialogText>{t('field.surrenderConfirm')}</GlassDialogText>
        </GlassDialog>

        {/* Card effect modal (long-press) */}
        <CardEffectModal
          card={detailCard ? toCardSVGData(detailCard) : null}
          onClose={() => setDetailCardId(null)}
        />
      </div>
    </ScreenShake>
  )
}
