import { useState, useMemo } from 'react'
import { useCardStore } from '@/stores/cardStore'
import { useDeckStore } from '@/stores/deckStore'
import { useBattleStore } from '@/stores/battleStore'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import { getFactionDisplay } from '@/lib/factions'
import { Button } from '@/components'
import type { CardDefinition } from '@/types/card'

type SelectionStep = 'frontend' | 'backend'

interface SelectableCardProps {
  card: CardDefinition
  selected: 'frontend' | 'backend' | null
  onSelect: () => void
}

function SelectableCard({ card, selected, onSelect }: SelectableCardProps) {
  const factionInfo = getFactionDisplay(card.faction ?? 'neutral')
  const labelColor = selected === 'frontend' ? '#ff6b6b' : '#69db7c'
  const labelText = selected === 'frontend' ? 'FE' : 'BE'

  return (
    <button
      onClick={onSelect}
      className="relative transition-[filter,box-shadow,transform] duration-200 active:scale-95"
      style={{
        width: 'calc(var(--gw) * 0.2)',
        height: 'calc(var(--gw) * 0.2 * 1.4)',
        borderRadius: 'calc(var(--gw) * 0.015)',
        filter: selected ? 'brightness(1.2)' : undefined,
        boxShadow: selected
          ? `0 0 20px ${labelColor}80, 0 5px 20px rgba(0,0,0,0.5)`
          : undefined,
      }}
    >
      {/* Selection ring */}
      {selected && (
        <span
          className="absolute pointer-events-none animate-[select-glow_1s_ease-in-out_infinite]"
          style={{
            inset: 'calc(var(--gw) * -0.006)',
            borderRadius: 'calc(var(--gw) * 0.018)',
            border: `2px solid ${labelColor}`,
          }}
        />
      )}

      {/* Card inner */}
      <div
        className="w-full h-full overflow-hidden flex flex-col items-center justify-between relative"
        style={{
          borderRadius: 'calc(var(--gw) * 0.015)',
          padding: 'calc(var(--gw) * 0.008)',
          background: factionInfo.gradient,
          border: `1px solid ${factionInfo.border}`,
          boxShadow: 'inset 0 0 10px rgba(255,255,255,0.08)',
        }}
      >
        {/* Cost badge */}
        <div
          className="absolute rounded-full bg-black/50 border border-white/30 flex items-center justify-center"
          style={{
            top: 'calc(var(--gw) * 0.006)',
            left: 'calc(var(--gw) * 0.006)',
            width: 'calc(var(--gw) * 0.04)',
            height: 'calc(var(--gw) * 0.04)',
          }}
        >
          <span className="font-black text-white" style={{ fontSize: 'calc(var(--gw) * 0.02)' }}>
            {card.stats.deploy_cost}
          </span>
        </div>

        {/* Selected zone label */}
        {selected && (
          <div
            className="absolute font-black flex items-center justify-center"
            style={{
              top: 'calc(var(--gw) * 0.006)',
              right: 'calc(var(--gw) * 0.006)',
              padding: '0 calc(var(--gw) * 0.008)',
              height: 'calc(var(--gw) * 0.035)',
              borderRadius: 'calc(var(--gw) * 0.006)',
              background: `${labelColor}30`,
              border: `1px solid ${labelColor}`,
              color: labelColor,
              fontSize: 'calc(var(--gw) * 0.018)',
            }}
          >
            {labelText}
          </div>
        )}

        {/* Icon */}
        <div
          className="flex-1 flex items-center justify-center"
          style={{ fontSize: 'calc(var(--gw) * 0.06)', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.3))' }}
        >
          🖥️
        </div>

        {/* Card name */}
        <div
          className="font-bold tracking-wider text-center text-white leading-tight truncate w-full"
          style={{ fontSize: 'calc(var(--gw) * 0.017)', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
        >
          {card.card_name}
        </div>

        {/* Stats */}
        <div className="flex font-bold text-white" style={{ gap: 'calc(var(--gw) * 0.015)', fontSize: 'calc(var(--gw) * 0.018)' }}>
          <span style={{ color: '#ff6b6b' }}>TP{card.stats.throughput}</span>
          <span style={{ color: '#69db7c' }}>AV{card.stats.availability}</span>
        </div>
      </div>
    </button>
  )
}

export function SelectingPhase() {
  const allCards = useCardStore((s) => s.allCards)
  const decks = useDeckStore((s) => s.decks)
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)
  const currentGameId = useGameStore((s) => s.currentGameId)

  const [frontendCardNo, setFrontendCardNo] = useState<number | null>(null)
  const [backendCardNo, setBackendCardNo] = useState<number | null>(null)
  const [step, setStep] = useState<SelectionStep>('frontend')
  const [submitted, setSubmitted] = useState(false)

  // Get resource cards from selected deck
  const resourceCards = useMemo(() => {
    const deck = decks.find((d) => d.deck_id === selectedDeckId)
    if (!deck || !deck.card_nos) return []

    // Deduplicate card numbers (deck may have multiples of same card)
    const uniqueCardNos = [...new Set(deck.card_nos)]
    return uniqueCardNos
      .map((cardNo) => allCards.find((c) => c.card_no === cardNo))
      .filter((c): c is CardDefinition => c != null && c.card_type === 'resource')
  }, [decks, selectedDeckId, allCards])

  function handleCardSelect(cardNo: number) {
    if (submitted) return

    if (step === 'frontend') {
      if (cardNo === backendCardNo) setBackendCardNo(null)
      setFrontendCardNo(cardNo)
      setStep('backend')
    } else {
      if (cardNo === frontendCardNo) {
        // Same card tapped — swap: put this in backend, clear frontend
        setBackendCardNo(cardNo)
        setFrontendCardNo(null)
        setStep('frontend')
        return
      }
      setBackendCardNo(cardNo)
    }
  }

  function handleConfirm() {
    if (!currentGameId || frontendCardNo == null || backendCardNo == null) return
    setSubmitted(true)
    wsClient.sendSelectStarters(currentGameId, frontendCardNo, backendCardNo)
  }

  function handleReset() {
    if (submitted) return
    setFrontendCardNo(null)
    setBackendCardNo(null)
    setStep('frontend')
  }

  const frontendDef = allCards.find((c) => c.card_no === frontendCardNo)
  const backendDef = allCards.find((c) => c.card_no === backendCardNo)
  const totalCost = (frontendDef?.stats.deploy_cost ?? 0) + (backendDef?.stats.deploy_cost ?? 0)
  const canConfirm = frontendCardNo != null && backendCardNo != null && !submitted

  return (
    <div className="h-full flex flex-col overflow-hidden relative" style={{ background: '#141824' }}>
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

      {/* Header */}
      <div className="relative z-10 text-center" style={{ padding: 'calc(var(--gw) * 0.04) calc(var(--gw) * 0.04) calc(var(--gw) * 0.02)' }}>
        <h1
          className="font-bold tracking-widest"
          style={{ color: 'rgba(0,200,255,0.9)', fontSize: 'calc(var(--gw) * 0.045)', textShadow: '0 0 20px rgba(0,200,255,0.3)' }}
        >
          STARTING RESOURCE
        </h1>
        <p className="font-mono" style={{ color: 'rgba(0,200,255,0.4)', fontSize: 'calc(var(--gw) * 0.025)', marginTop: 'calc(var(--gw) * 0.01)' }}>
          {submitted
            ? 'Waiting for opponent...'
            : step === 'frontend'
              ? 'Select a resource for FRONTEND'
              : 'Select a resource for BACKEND'
          }
        </p>
      </div>

      {/* Selected cards preview */}
      <div
        className="relative z-10 flex items-center justify-center"
        style={{ gap: 'calc(var(--gw) * 0.06)', padding: 'calc(var(--gw) * 0.015) 0' }}
      >
        {/* Frontend slot */}
        <div className="flex flex-col items-center" style={{ gap: 'calc(var(--gw) * 0.008)' }}>
          <span className="font-bold" style={{ color: '#ff6b6b', fontSize: 'calc(var(--gw) * 0.022)' }}>FRONTEND</span>
          <div
            className="rounded flex items-center justify-center"
            style={{
              width: 'calc(var(--gw) * 0.16)',
              height: 'calc(var(--gw) * 0.05)',
              background: frontendCardNo != null ? 'rgba(255,107,107,0.15)' : 'rgba(255,255,255,0.05)',
              border: `1px dashed ${frontendCardNo != null ? '#ff6b6b' : 'rgba(255,255,255,0.15)'}`,
              color: frontendCardNo != null ? '#ff6b6b' : 'rgba(255,255,255,0.3)',
              fontSize: 'calc(var(--gw) * 0.02)',
            }}
          >
            {frontendDef ? frontendDef.card_name : '---'}
          </div>
        </div>

        {/* Backend slot */}
        <div className="flex flex-col items-center" style={{ gap: 'calc(var(--gw) * 0.008)' }}>
          <span className="font-bold" style={{ color: '#69db7c', fontSize: 'calc(var(--gw) * 0.022)' }}>BACKEND</span>
          <div
            className="rounded flex items-center justify-center"
            style={{
              width: 'calc(var(--gw) * 0.16)',
              height: 'calc(var(--gw) * 0.05)',
              background: backendCardNo != null ? 'rgba(105,219,124,0.15)' : 'rgba(255,255,255,0.05)',
              border: `1px dashed ${backendCardNo != null ? '#69db7c' : 'rgba(255,255,255,0.15)'}`,
              color: backendCardNo != null ? '#69db7c' : 'rgba(255,255,255,0.3)',
              fontSize: 'calc(var(--gw) * 0.02)',
            }}
          >
            {backendDef ? backendDef.card_name : '---'}
          </div>
        </div>
      </div>

      {/* Card grid */}
      <div
        className="flex-1 relative z-10 overflow-y-auto"
        style={{ padding: 'calc(var(--gw) * 0.02) calc(var(--gw) * 0.04)' }}
      >
        <div
          className="flex flex-wrap justify-center"
          style={{ gap: 'calc(var(--gw) * 0.015)' }}
        >
          {resourceCards.map((card) => {
            const selected = card.card_no === frontendCardNo
              ? 'frontend' as const
              : card.card_no === backendCardNo
                ? 'backend' as const
                : null

            return (
              <SelectableCard
                key={card.card_no}
                card={card}
                selected={selected}
                onSelect={() => handleCardSelect(card.card_no)}
              />
            )
          })}
        </div>
      </div>

      {/* Bottom action bar */}
      <div
        className="relative z-10 flex items-center justify-between"
        style={{
          padding: 'calc(var(--gw) * 0.02) calc(var(--gw) * 0.04)',
          borderTop: '1px solid rgba(0,200,255,0.12)',
          background: 'rgba(0,0,0,0.3)',
        }}
      >
        <div className="font-mono" style={{ color: 'rgba(0,200,255,0.5)', fontSize: 'calc(var(--gw) * 0.022)' }}>
          Cost: <span style={{ color: canConfirm ? '#ffa94d' : 'rgba(255,255,255,0.3)' }}>{totalCost}</span>
        </div>

        <div className="flex" style={{ gap: 'calc(var(--gw) * 0.02)' }}>
          <Button variant="ghost" size="sm" onClick={handleReset} disabled={submitted}>
            Reset
          </Button>
          <Button size="sm" onClick={handleConfirm} disabled={!canConfirm}>
            {submitted ? 'Waiting...' : 'Confirm'}
          </Button>
        </div>
      </div>
    </div>
  )
}
