import { useState, useMemo, useRef, useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useCardStore } from '@/stores/cardStore'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import { Button } from '@/components'
import { GlassDialog, GlassDialogText } from '@/components/GlassDialog'
import { ListCard } from '@/components/card'
import { PlaceParticles } from './field/PlaceParticles'
import type { CardDefinition } from '@/types/card'
import type { AvailableAction } from '@/types/game'

interface SelectableCardProps {
  card: CardDefinition
  selected: 'frontend' | 'backend' | null
  highlighted: boolean
  onSelect: () => void
}

function SelectableCard({ card, selected, highlighted, onSelect }: SelectableCardProps) {
  const labelColor = selected === 'frontend' ? '#ff6b6b' : '#69db7c'
  const labelText = selected === 'frontend' ? 'FE' : 'BE'

  return (
    <button
      onClick={onSelect}
      className="relative transition-[filter,box-shadow,transform] duration-200 active:scale-95"
      style={{
        borderRadius: 5,
        filter: selected ? 'brightness(1.2)' : undefined,
        boxShadow: selected
          ? `0 0 20px ${labelColor}80, 0 5px 20px rgba(0,0,0,0.5)`
          : highlighted
            ? '0 0 12px rgba(0,200,255,0.4), 0 0 4px rgba(0,200,255,0.2)'
            : undefined,
      }}
    >
      {/* Selection ring */}
      {selected && (
        <span
          className="absolute pointer-events-none animate-[select-glow_1s_ease-in-out_infinite]"
          style={{
            inset: -3,
            borderRadius: 8,
            border: `2px solid ${labelColor}`,
          }}
        />
      )}

      {/* Highlight ring for "select this" state */}
      {highlighted && !selected && (
        <span
          className="absolute pointer-events-none animate-pulse"
          style={{
            inset: -2,
            borderRadius: 7,
            border: '2px solid rgba(0,200,255,0.5)',
          }}
        />
      )}

      {/* Selected zone label */}
      {selected && (
        <div
          className="absolute font-black flex items-center justify-center z-10"
          style={{
            top: 4,
            right: 4,
            padding: '1px 6px',
            borderRadius: 4,
            background: `${labelColor}30`,
            border: `1px solid ${labelColor}`,
            color: labelColor,
            fontSize: 10,
          }}
        >
          {labelText}
        </div>
      )}

      <ListCard card={card} />
    </button>
  )
}

export function SelectingPhase() {
  const { t } = useTranslation('battle')
  const allCards = useCardStore((s) => s.allCards)
  const currentGameId = useGameStore((s) => s.currentGameId)
  const availableActions = useGameStore((s) => s.gameState?.my.available_actions) ?? []

  // Selected card (from grid) awaiting slot assignment
  const [selectedCardNo, setSelectedCardNo] = useState<number | null>(null)
  const [frontendCardNo, setFrontendCardNo] = useState<number | null>(null)
  const [backendCardNo, setBackendCardNo] = useState<number | null>(null)
  const [frontendChoice, setFrontendChoice] = useState<{ option: string } | undefined>()
  const [backendChoice, setBackendChoice] = useState<{ option: string } | undefined>()
  const [submitted, setSubmitted] = useState(false)
  const [placedSlot, setPlacedSlot] = useState<'frontend' | 'backend' | null>(null)
  const placedTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Choice dialog state: shown when a card with choice_options is placed
  const [pendingChoice, setPendingChoice] = useState<{
    cardNo: number; slot: 'frontend' | 'backend'; options: string[]
  } | null>(null)

  const triggerPlaceAnim = useCallback((slot: 'frontend' | 'backend') => {
    setPlacedSlot(slot)
    clearTimeout(placedTimerRef.current)
    placedTimerRef.current = setTimeout(() => setPlacedSlot(null), 600)
  }, [])

  // Get selectable cards from server's available_actions (select_starter)
  const starterActions = useMemo(
    () =>
      availableActions.filter(
        (a): a is Extract<AvailableAction, { type: 'select_starter' }> =>
          a.type === 'select_starter',
      ),
    [availableActions],
  )

  // Map card_id → action info for zone constraints and choice_options
  const starterInfoMap = useMemo(() => {
    const map = new Map<number, { valid_zones: string[]; choice_options?: string[] }>()
    for (const action of starterActions) {
      if (!map.has(action.card_id)) {
        map.set(action.card_id, { valid_zones: action.valid_zones, choice_options: action.choice_options })
      }
    }
    return map
  }, [starterActions])

  const resourceCards = useMemo(() => {
    const seen = new Set<number>()
    const cards: CardDefinition[] = []
    for (const action of starterActions) {
      if (seen.has(action.card_id)) continue
      seen.add(action.card_id)
      const def = allCards.find((c) => c.card_no === action.card_id)
      if (def) cards.push(def)
    }
    return cards
  }, [starterActions, allCards])

  // Reset submitted state if server rejected the selection
  // (available_actions still contain select_starter → server did not accept)
  useEffect(() => {
    if (submitted && starterActions.length > 0) {
      setSubmitted(false)
    }
  }, [submitted, starterActions])

  // Step 1: Select a card from the grid
  function handleCardSelect(cardNo: number) {
    if (submitted) return
    setSelectedCardNo((prev) => (prev === cardNo ? null : cardNo))
  }

  // Check if the selected card can be placed in a given zone
  function canPlaceInZone(cardNo: number | null, zone: 'frontend' | 'backend'): boolean {
    if (cardNo == null) return false
    const info = starterInfoMap.get(cardNo)
    return info != null && info.valid_zones.includes(zone)
  }

  // Step 2: Select a slot (frontend or backend) to place the selected card
  function handleSlotClick(slot: 'frontend' | 'backend') {
    if (submitted || selectedCardNo == null) return
    if (!canPlaceInZone(selectedCardNo, slot)) return

    const info = starterInfoMap.get(selectedCardNo)
    const choiceOpts = info?.choice_options

    // If card has choice_options, show choice dialog before placing
    if (choiceOpts && choiceOpts.length > 0) {
      setPendingChoice({ cardNo: selectedCardNo, slot, options: choiceOpts })
      return
    }

    placeCard(selectedCardNo, slot, undefined)
  }

  function placeCard(cardNo: number, slot: 'frontend' | 'backend', choiceData: { option: string } | undefined) {
    if (slot === 'frontend') {
      if (cardNo === backendCardNo) { setBackendCardNo(null); setBackendChoice(undefined) }
      setFrontendCardNo(cardNo)
      setFrontendChoice(choiceData)
      triggerPlaceAnim('frontend')
    } else {
      if (cardNo === frontendCardNo) { setFrontendCardNo(null); setFrontendChoice(undefined) }
      setBackendCardNo(cardNo)
      setBackendChoice(choiceData)
      triggerPlaceAnim('backend')
    }
    setSelectedCardNo(null)
  }

  function handleChoiceSelect(option: string) {
    if (!pendingChoice) return
    placeCard(pendingChoice.cardNo, pendingChoice.slot, { option })
    setPendingChoice(null)
  }

  function handleConfirm() {
    if (!currentGameId || frontendCardNo == null || backendCardNo == null) return
    setSubmitted(true)
    wsClient.sendSelectStarters(currentGameId, frontendCardNo, backendCardNo, frontendChoice, backendChoice)
  }

  function handleReset() {
    if (submitted) return
    setFrontendCardNo(null)
    setBackendCardNo(null)
    setFrontendChoice(undefined)
    setBackendChoice(undefined)
    setSelectedCardNo(null)
  }

  const frontendDef = allCards.find((c) => c.card_no === frontendCardNo)
  const backendDef = allCards.find((c) => c.card_no === backendCardNo)
  const totalCost = (frontendDef?.stats.deploy_cost ?? 0) + (backendDef?.stats.deploy_cost ?? 0)
  const canConfirm = frontendCardNo != null && backendCardNo != null && !submitted
  const hasSelection = selectedCardNo != null
  const canPlaceFE = canPlaceInZone(selectedCardNo, 'frontend')
  const canPlaceBE = canPlaceInZone(selectedCardNo, 'backend')

  // Slot size matches card grid: 3 cols, gap-2 (8px), padding 4% each side
  const slotW = 'calc((var(--gw) * 0.92 - 16px) / 3)'
  const slotH = `calc((var(--gw) * 0.92 - 16px) / 3 * 1.4)`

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
          {t('selecting.title')}
        </h1>
        <p className="font-mono" style={{ color: 'rgba(0,200,255,0.4)', fontSize: 'calc(var(--gw) * 0.025)', marginTop: 'calc(var(--gw) * 0.01)' }}>
          {submitted
            ? t('selecting.waitingForOpponent')
            : hasSelection
              ? t('selecting.selectSlot')
              : t('selecting.selectCard')
          }
        </p>
      </div>

      {/* Selected cards preview — clickable slots */}
      <div
        className="relative z-10 flex items-center justify-center"
        style={{ gap: 'calc(var(--gw) * 0.04)', padding: 'calc(var(--gw) * 0.015) calc(var(--gw) * 0.04)' }}
      >
        {/* Frontend slot */}
        <div className="flex flex-col items-center" style={{ gap: 'calc(var(--gw) * 0.008)' }}>
          <span className="font-bold" style={{ color: '#ff6b6b', fontSize: 'calc(var(--gw) * 0.022)' }}>{t('selecting.frontend')}</span>
          <button
            onClick={() => handleSlotClick('frontend')}
            disabled={!hasSelection || submitted || !canPlaceFE}
            className="relative flex items-center justify-center border border-dashed transition-[border-color,box-shadow,opacity] duration-200"
            style={{
              width: slotW,
              height: slotH,
              borderRadius: 5,
              background: frontendCardNo != null ? 'rgba(255,107,107,0.08)' : 'rgba(0,200,255,0.03)',
              borderColor: hasSelection && canPlaceFE ? '#ff6b6b' : frontendCardNo != null ? '#ff6b6b' : 'rgba(0,200,255,0.25)',
              boxShadow: hasSelection && canPlaceFE ? '0 0 12px rgba(255,107,107,0.3)' : undefined,
              cursor: hasSelection && canPlaceFE ? 'pointer' : 'default',
              opacity: hasSelection && !canPlaceFE ? 0.35 : 1,
            }}
          >
            {frontendDef ? (
              <div
                key={frontendCardNo}
                className="w-full h-full relative"
                style={{
                  animation: placedSlot === 'frontend' ? 'card-place 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' : undefined,
                }}
              >
                <ListCard card={frontendDef} />
                {placedSlot === 'frontend' && (
                  <>
                    <span
                      className="absolute pointer-events-none rounded-full border-2 border-[rgba(0,200,255,0.6)]"
                      style={{ inset: '-10%', animation: 'place-ring 0.8s ease-out forwards' }}
                    />
                    <PlaceParticles />
                  </>
                )}
              </div>
            ) : (
              <span className="font-mono" style={{ color: hasSelection && canPlaceFE ? '#ff6b6b' : 'rgba(255,255,255,0.2)', fontSize: 'calc(var(--gw) * 0.035)' }}>
                {hasSelection && canPlaceFE ? '▼' : 'F'}
              </span>
            )}
          </button>
        </div>

        {/* Backend slot */}
        <div className="flex flex-col items-center" style={{ gap: 'calc(var(--gw) * 0.008)' }}>
          <span className="font-bold" style={{ color: '#69db7c', fontSize: 'calc(var(--gw) * 0.022)' }}>{t('selecting.backend')}</span>
          <button
            onClick={() => handleSlotClick('backend')}
            disabled={!hasSelection || submitted || !canPlaceBE}
            className="relative flex items-center justify-center border border-dashed transition-[border-color,box-shadow,opacity] duration-200"
            style={{
              width: slotW,
              height: slotH,
              borderRadius: 5,
              background: backendCardNo != null ? 'rgba(105,219,124,0.08)' : 'rgba(0,200,255,0.03)',
              borderColor: hasSelection && canPlaceBE ? '#69db7c' : backendCardNo != null ? '#69db7c' : 'rgba(0,200,255,0.25)',
              boxShadow: hasSelection && canPlaceBE ? '0 0 12px rgba(105,219,124,0.3)' : undefined,
              cursor: hasSelection && canPlaceBE ? 'pointer' : 'default',
              opacity: hasSelection && !canPlaceBE ? 0.35 : 1,
            }}
          >
            {backendDef ? (
              <div
                key={backendCardNo}
                className="w-full h-full relative"
                style={{
                  animation: placedSlot === 'backend' ? 'card-place 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' : undefined,
                }}
              >
                <ListCard card={backendDef} />
                {placedSlot === 'backend' && (
                  <>
                    <span
                      className="absolute pointer-events-none rounded-full border-2 border-[rgba(0,200,255,0.6)]"
                      style={{ inset: '-10%', animation: 'place-ring 0.8s ease-out forwards' }}
                    />
                    <PlaceParticles />
                  </>
                )}
              </div>
            ) : (
              <span className="font-mono" style={{ color: hasSelection && canPlaceBE ? '#69db7c' : 'rgba(255,255,255,0.2)', fontSize: 'calc(var(--gw) * 0.035)' }}>
                {hasSelection && canPlaceBE ? '▼' : 'B'}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Card grid — 3 columns like card list screen */}
      <div
        className="flex-1 relative z-10 overflow-y-auto"
        style={{ padding: 'calc(var(--gw) * 0.02) calc(var(--gw) * 0.04)' }}
      >
        <div className="grid grid-cols-3 gap-2 max-w-lg mx-auto">
          {resourceCards.map((card) => {
            const selected = card.card_no === frontendCardNo
              ? 'frontend' as const
              : card.card_no === backendCardNo
                ? 'backend' as const
                : null
            const highlighted = card.card_no === selectedCardNo

            return (
              <SelectableCard
                key={card.card_no}
                card={card}
                selected={selected}
                highlighted={highlighted}
                onSelect={() => handleCardSelect(card.card_no)}
              />
            )
          })}
        </div>
      </div>

      {/* Deploy choice dialog */}
      <GlassDialog
        open={pendingChoice != null}
        onClose={() => setPendingChoice(null)}
        title={t('field.chooseEffect')}
        actions={pendingChoice?.options.map((opt) => ({
          label: opt,
          variant: 'confirm' as const,
          onClick: () => handleChoiceSelect(opt),
        })) ?? []}
      >
        <GlassDialogText>{t('field.chooseEffectDesc')}</GlassDialogText>
      </GlassDialog>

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
          {t('selecting.cost')} <span style={{ color: canConfirm ? '#ffa94d' : 'rgba(255,255,255,0.3)' }}>{totalCost}</span>
        </div>

        <div className="flex" style={{ gap: 'calc(var(--gw) * 0.02)' }}>
          <Button variant="ghost" size="sm" onClick={handleReset} disabled={submitted}>
            {t('common:reset')}
          </Button>
          <Button size="sm" onClick={handleConfirm} disabled={!canConfirm}>
            {submitted ? t('selecting.waiting') : t('common:confirm')}
          </Button>
        </div>
      </div>
    </div>
  )
}
