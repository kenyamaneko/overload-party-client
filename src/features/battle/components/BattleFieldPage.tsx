import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { useBattleField } from '../hooks/useBattleField'
import { useBattleActions } from '../hooks/useBattleActions'
import { FieldLayout } from './field/FieldLayout'
import { HandArea } from './hand/HandArea'
import { OpponentHand } from './hand/OpponentHand'
import { StampPalette } from './stamps/StampPalette'
import { SelectingPhase } from './SelectingPhase'
import { Button } from '@/components'
import { useCardStore } from '@/stores/cardStore'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'
import { wsClient } from '@/lib/ws'
import type { GamePhase } from '@/generated/constants'
import type { Zone } from '@/types/game'

const phaseLabels = {
  draw: 'Draw',
  dv_gen: 'DV Gen',
  main: 'Main',
  battle: 'Battle',
  end: 'End',
  selecting: 'Selecting',
} satisfies Record<GamePhase, string>

/**
 * Area ratios (total = 100):
 *   Opponent hand:   9%
 *   Opponent field: 35%
 *   Center area:     7%
 *   My field:       35%
 *   My hand:        14%
 */

export function BattleFieldPage() {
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
  const allCards = useCardStore((s) => s.allCards)
  const currentGameId = useGameStore((s) => s.currentGameId)
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)

  // Send game_enter when entering battle
  useEffect(() => {
    if (currentGameId && selectedDeckId) {
      wsClient.sendGameEnter(currentGameId, selectedDeckId)
    }
  }, [currentGameId, selectedDeckId])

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
      // Fallback: if card definition not loaded, allow all zones
      return ['frontend', 'backend', 'support']
    }
    if (def.card_type === 'resource') return ['frontend', 'backend']
    if (def.card_type === 'support') return ['support']
    return []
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
          LOADING...
        </p>
      </div>
    )
  }

  // Selecting phase: show starting resource selection screen
  if (currentPhase === 'selecting') {
    return <SelectingPhase />
  }

  return (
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
            trashCount={opponentTrashCount}
            repoCount={opponentRepoCount}
            label="OPPONENT"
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
            className={`font-bold ${isMyTurn ? 'text-op-success' : 'text-op-error'}`}
            style={{ fontSize: 'calc(var(--gw) * 0.038)' }}
          >
            {currentPhase ? phaseLabels[currentPhase as GamePhase] ?? currentPhase : '-'}
          </span>
        </div>
        {isMyTurn && (
          <Button
            size="sm"
            onClick={endPhase}
            className="!px-[calc(var(--gw)*0.03)] !py-[calc(var(--gw)*0.012)] !text-[calc(var(--gw)*0.032)]"
          >
            End Phase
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
            label="YOU"
            budget={myBudget}
            dv={myDV}
            stampContent={<StampPalette onSend={(no) => console.log(`Stamp: ${no}`)} />}
            highlightZones={highlightZones}
            placedInstanceId={placedInstanceId}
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
    </div>
  )
}
