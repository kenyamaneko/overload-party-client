import { useCallback } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import type { CardPosition, DVDistribution } from '@/types/ws'
import type { GameActionType, Rank } from '@kenyamaneko/overload-party-generated/constants'

/** Hook providing game action helpers (delegates to WS client) */
export function useBattleActions() {
  const currentGameId = useGameStore((s) => s.currentGameId)

  const sendAction = useCallback(
    (actionType: GameActionType, data: unknown) => {
      if (!currentGameId) return
      wsClient.sendGameAction(currentGameId, actionType, data)
    },
    [currentGameId],
  )

  const playCard = useCallback(
    (cardInstanceId: string, position: CardPosition, targetInstanceId?: string, choiceData?: { option: string }) => {
      sendAction('play_card', { cardInstanceId, position, targetInstanceId, choiceData })
    },
    [sendAction],
  )

  const attack = useCallback(
    (attackerInstanceId: string, targetInstanceId: string) => {
      sendAction('attack', { attackerInstanceId, targetInstanceId })
    },
    [sendAction],
  )

  const scaleUp = useCallback(
    (componentInstanceId: string, targetRank: Rank, instanceFamily?: string) => {
      sendAction('scale_up', { componentInstanceId, targetRank, instanceFamily })
    },
    [sendAction],
  )

  const distributeYield = useCallback(
    (distributions: DVDistribution[]) => {
      sendAction('monetize', { distributions })
    },
    [sendAction],
  )

  const discardHand = useCallback(
    (cardInstanceIds: string[]) => {
      sendAction('discard_hand', { cardInstanceIds })
    },
    [sendAction],
  )

  const activateEffect = useCallback(
    (instanceId: string, targetInstanceId?: string) => {
      sendAction('activate_effect', { instanceId, targetInstanceId })
    },
    [sendAction],
  )

  const setReactive = useCallback(
    (instanceId: string) => {
      sendAction('set_reactive', { instanceId })
    },
    [sendAction],
  )

  const migrate = useCallback(
    (sourceInstanceId: string, targetInstanceId: string) => {
      sendAction('migrate', { sourceInstanceId, targetInstanceId })
    },
    [sendAction],
  )

  const endPhase = useCallback(() => {
    sendAction('end_phase', {})
  }, [sendAction])

  const forfeit = useCallback(() => {
    if (!currentGameId) return
    wsClient.sendGameAction(currentGameId, 'forfeit', {})
  }, [currentGameId])

  return { playCard, attack, scaleUp, distributeYield, discardHand, activateEffect, setReactive, migrate, endPhase, forfeit }
}
