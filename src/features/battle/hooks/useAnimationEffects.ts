import { createElement, useState, useCallback, useRef } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { getFactionDisplay } from '@/lib/factions'
import { playSE } from '@/lib/audio/audioManager'
import type { AnimationEvent } from '../components/animations/AnimationLayer'
import { AttackAnimation } from '../components/animations/AttackAnimation'
import { DestroyAnimation } from '../components/animations/DestroyAnimation'
import type { ResourceInstance } from '@/types/game'
import type { CardDefinition } from '@/types/card'
import type { ActionPerformedMessage } from '@/types/ws'

export function useAnimationEffects() {
  const [events, setEvents] = useState<AnimationEvent[]>([])
  const [hitIds, setHitIds] = useState<Set<string>>(new Set())
  const [dyingIds, setDyingIds] = useState<Set<string>>(new Set())
  const [shaking, setShaking] = useState(false)
  const [deployPreview, setDeployPreview] = useState<{ cardId: string } | null>(null)

  const eventCounterRef = useRef(0)
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hitTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const destroyTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const enqueue = useCallback((event: AnimationEvent) => {
    setEvents((prev) => [...prev, event])
  }, [])

  const onComplete = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const triggerShake = useCallback((ms = 400) => {
    setShaking(true)
    clearTimeout(shakeTimerRef.current)
    shakeTimerRef.current = setTimeout(() => setShaking(false), ms)
  }, [])

  const findResource = useCallback(
    (instanceID: string): ResourceInstance | null => {
      const gs = useGameStore.getState().gameState
      if (!gs) return null
      const fields = [gs.myView.field, gs.oppView.field]
      for (const field of fields) {
        for (const zone of [field.frontend, field.backend]) {
          for (const slot of zone) {
            if (slot?.instanceID === instanceID) return slot
          }
        }
      }
      return null
    },
    [],
  )

  const enqueueAttackEffects = useCallback(
    (params: {
      action: ActionPerformedMessage
      findResource: (id: string) => ResourceInstance | null
      allCards: CardDefinition[]
    }) => {
      const { action, allCards } = params
      const data = (action as ActionPerformedMessage<'attack'>).action_data
      const targetId = data.targetId

      // Compute damage from state diff
      const preTarget = targetId ? findResource(targetId) : null
      let postTarget: ResourceInstance | null = null
      if (targetId && action.state) {
        const postFields = [action.state.myView.field, action.state.oppView.field]
        for (const field of postFields) {
          for (const zone of [field.frontend, field.backend]) {
            for (const slot of zone) {
              if (slot?.instanceID === targetId) postTarget = slot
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
            ? allCards.find((c) => c.card_id === preTarget.cardID)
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
    },
    [enqueue, onComplete, triggerShake, findResource],
  )

  const clearTimers = useCallback(() => {
    clearTimeout(shakeTimerRef.current)
    clearTimeout(hitTimerRef.current)
    clearTimeout(destroyTimerRef.current)
  }, [])

  return {
    events,
    enqueue,
    onComplete,
    shaking,
    triggerShake,
    hitIds,
    dyingIds,
    deployPreview,
    setDeployPreview,
    enqueueAttackEffects,
    findResource,
    clearTimers,
  }
}
