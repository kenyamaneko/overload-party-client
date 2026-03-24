import { createElement, useState, useEffect, useCallback, useRef } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useCardStore } from '@/stores/cardStore'
import { getFactionDisplay } from '@/lib/factions'
import { playSE } from '@/lib/audio/audioManager'
import type { SESound } from '@/lib/audio/audioManager'
import type { ClientGameState } from '@/types/game'
import type { ActionPerformedMessage, BattleStartEventData, TurnStartEventData } from '@/types/ws'
import type { PlayCardEventData } from '@kenyamaneko/overload-party-gamedata/eventData'
import type { AnimationEvent } from '../components/animations/AnimationLayer'
import { AttackAnimation } from '../components/animations/AttackAnimation'
import { DestroyAnimation } from '../components/animations/DestroyAnimation'
import type { ResourceInstance } from '@/types/game'

/** SE sound per action type (actions not listed here play no SE). */
const ACTION_SE: Partial<Record<string, SESound>> = {
  play_card: 'card_play',
  attack: 'attack',
  scale_up: 'scale_up',
  activate_effect: 'activate_effect',
  monetize: 'monetize',
  battle_start: 'battle_start',
  turn_start: 'turn_start',
}

/** Animation delay (ms) per action type. */
const ACTION_DELAYS: Record<string, number> = {
  attack: 2000,
  scale_up: 2000,
  activate_effect: 2000,
  monetize: 2000,
  end_phase: 2000,
  discard_hand: 2000,
  battle_start: 3400,
  turn_start: 2100,
}

/**
 * Processes the action_performed queue from gameStore.
 * Applies each action's post-state with a delay so the player
 * can see opponent actions happening one at a time.
 *
 * Enqueues visual AnimationEvents for AnimationLayer (attack slash,
 * damage numbers, destroy explosions, screen shake).
 */
export function useBattleAnimations() {
  const queue = useGameStore((s) => s.actionQueue)
  const dequeue = useGameStore((s) => s.dequeueAction)
  const updateGameState = useGameStore((s) => s.updateGameState)
  const applyPendingState = useGameStore((s) => s.applyPendingState)
  const allCards = useCardStore((s) => s.allCards)

  const [isAnimating, setIsAnimating] = useState(false)
  const [currentAction, setCurrentAction] = useState<ActionPerformedMessage | null>(null)
  const [shaking, setShaking] = useState(false)
  const processingRef = useRef(false)
  // モジュールレベルの変数ではなく useRef で管理することで HMR やテストでリセットされる
  const eventCounterRef = useRef(0)

  // Banner state driven by action queue
  const [battleStart, setBattleStart] = useState<{
    myName: string; myLevel: number
    opponentName: string; opponentLevel: number | null
    matchType: string
  } | null>(null)
  const [turnBanner, setTurnBanner] = useState<{
    isMyTurn: boolean; turn: number
  } | null>(null)

  // Draw animation state (triggered by hand count increase during state updates)
  const [drawInfo, setDrawInfo] = useState<{ count: number } | null>(null)
  const drawTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hitTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const destroyTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Opponent deploy preview (card_id shown for 2s when opponent plays a card)
  const [deployPreview, setDeployPreview] = useState<{ cardId: string } | null>(null)

  // Visual animation events (for AnimationLayer)
  const [events, setEvents] = useState<AnimationEvent[]>([])

  // Track which instanceIds are hit or dying this frame
  const [hitIds, setHitIds] = useState<Set<string>>(new Set())
  const [dyingIds, setDyingIds] = useState<Set<string>>(new Set())

  const enqueue = useCallback((event: AnimationEvent) => {
    setEvents((prev) => [...prev, event])
  }, [])

  const onComplete = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  /** Detect hand count increase and trigger draw animation. */
  const triggerDrawIfNeeded = useCallback((nextState: ClientGameState) => {
    const prevCount = useGameStore.getState().gameState?.my.hand.length ?? 0
    const nextCount = nextState.my.hand.length
    if (nextCount > prevCount) {
      setDrawInfo({ count: nextCount - prevCount })
      clearTimeout(drawTimerRef.current)
      drawTimerRef.current = setTimeout(() => setDrawInfo(null), 600)
    }
  }, [])

  /** Trigger screen shake for a duration. */
  const triggerShake = useCallback((ms = 400) => {
    setShaking(true)
    clearTimeout(shakeTimerRef.current)
    shakeTimerRef.current = setTimeout(() => setShaking(false), ms)
  }, [])

  /** Find a resource instance by ID across both fields in a game state. */
  const findResource = useCallback(
    (instanceId: string): ResourceInstance | null => {
      const gs = useGameStore.getState().gameState
      if (!gs) return null
      const fields = [gs.my.field, gs.opponent.field]
      for (const field of fields) {
        for (const zone of [field.frontend, field.backend]) {
          for (const slot of zone) {
            if (slot?.instanceId === instanceId) return slot
          }
        }
      }
      return null
    },
    [],
  )

  const processNext = useCallback(async () => {
    const q = useGameStore.getState().actionQueue
    if (q.length === 0 || processingRef.current) return

    processingRef.current = true
    const action = q[0]!
    setIsAnimating(true)
    setCurrentAction(action)

    const se = ACTION_SE[action.action_type]
    if (se) playSE(se)

    const delay = ACTION_DELAYS[action.action_type] ?? 500

    // ─── Banner events ───
    // Apply state update immediately for banners so the UI updates before the banner renders.
    if (action.action_type === 'battle_start' || action.action_type === 'turn_start') {
      triggerDrawIfNeeded(action.state)
      updateGameState(action.state)
    }

    if (action.action_type === 'battle_start') {
      const d = action.action_data as BattleStartEventData
      setBattleStart({
        myName: d.my_name ?? 'You',
        myLevel: d.my_level ?? 1,
        opponentName: d.opponent_name ?? '???',
        opponentLevel: d.opponent_level ?? null,
        matchType: d.match_type ?? 'npc',
      })
    } else if (action.action_type === 'turn_start') {
      const d = action.action_data as TurnStartEventData
      setTurnBanner({ isMyTurn: d.is_my_turn ?? false, turn: d.turn ?? 1 })
    }

    // ─── Enqueue visual effects based on action type ───
    if (action.action_type === 'attack') {
      const data = (action as ActionPerformedMessage<'attack'>).action_data
      const targetId = data.targetId

      // Compute damage from state diff
      const preTarget = targetId ? findResource(targetId) : null
      // Find the target in the post-action state
      let postTarget: ResourceInstance | null = null
      if (targetId && action.state) {
        const postFields = [action.state.my.field, action.state.opponent.field]
        for (const field of postFields) {
          for (const zone of [field.frontend, field.backend]) {
            for (const slot of zone) {
              if (slot?.instanceId === targetId) postTarget = slot
            }
          }
        }
      }

      const damage = preTarget && postTarget
        ? preTarget.currentAV - postTarget.currentAV
        : preTarget?.currentAV ?? 0
      const destroyed = postTarget === null || (postTarget?.currentAV ?? 0) <= 0

      // Mark target as hit
      if (targetId) {
        setHitIds(new Set([targetId]))
        clearTimeout(hitTimerRef.current)
        hitTimerRef.current = setTimeout(() => setHitIds(new Set()), 180)
      }

      // Screen shake on hit
      triggerShake(150)

      // Attack slash + damage number
      const atkEventId = `atk-${++eventCounterRef.current}`
      enqueue({
        id: atkEventId,
        type: 'attack',
        content: createElement(AttackAnimation, {
          damage: damage > 0 ? damage : 1,
          onDone: () => onComplete(atkEventId),
        }),
      })

      // If target was destroyed, queue destroy effect after a small delay
      if (destroyed && targetId) {
        destroyTimerRef.current = setTimeout(() => {
          playSE('destroy')
          setDyingIds(new Set([targetId]))
          triggerShake(180)

          const cardDef = preTarget
            ? allCards.find((c) => c.card_id === preTarget.cardId)
            : null
          const factionInfo = getFactionDisplay(cardDef?.faction ?? 'Neutral')

          const destroyEventId = `destroy-${++eventCounterRef.current}`
          enqueue({
            id: destroyEventId,
            type: 'destroy',
            content: createElement(DestroyAnimation, {
              cardName: cardDef?.card_name ?? 'UNKNOWN',
              color: factionInfo.border.replace(/[,\s][\d.]+\)$/, ')') || '#f87171',
              onDone: () => {
                onComplete(destroyEventId)
                setDyingIds(new Set())
              },
            }),
          })
        }, 180)
      }
    }

    // ─── play_card: apply state first (for deploy animation), then show card detail ───
    if (action.action_type === 'play_card') {
      triggerDrawIfNeeded(action.state)
      updateGameState(action.state)
      // Wait for deploy animation (ring + particles) to settle
      await new Promise((r) => setTimeout(r, 700))
      // Show card detail preview for 1 second
      const d = action.action_data as unknown as PlayCardEventData
      if (d.cardId) {
        setDeployPreview({ cardId: d.cardId })
        await new Promise((r) => setTimeout(r, 1000))
        setDeployPreview(null)
      }
    } else {
      await new Promise((r) => setTimeout(r, delay))

      // Clear banners after their display duration
      if (action.action_type === 'battle_start') setBattleStart(null)
      if (action.action_type === 'turn_start') setTurnBanner(null)

      triggerDrawIfNeeded(action.state)
      updateGameState(action.state)
    }
    dequeue()
    setCurrentAction(null)
    processingRef.current = false

    // Process next action or finish
    const remaining = useGameStore.getState().actionQueue
    if (remaining.length > 0) {
      processNext()
    } else {
      setIsAnimating(false)
      applyPendingState()
    }
  }, [dequeue, updateGameState, applyPendingState, enqueue, onComplete, triggerShake, triggerDrawIfNeeded, findResource, allCards])

  useEffect(() => {
    return () => {
      clearTimeout(drawTimerRef.current)
      clearTimeout(shakeTimerRef.current)
      clearTimeout(hitTimerRef.current)
      clearTimeout(destroyTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (queue.length > 0 && !processingRef.current) {
      processNext()
    }
  }, [queue.length, processNext])

  return { isAnimating, currentAction, events, enqueue, onComplete, shaking, hitIds, dyingIds, battleStart, turnBanner, drawInfo, deployPreview }
}
