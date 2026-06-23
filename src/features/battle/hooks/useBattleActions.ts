import { useCallback } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import type { CardPosition, DVDistribution } from '@/types/ws'
import type { Rank } from '@kenyamaneko/overload-party-game-design-constants'
import type { GameActionType, WinReason } from '@kenyamaneko/overload-party-game-logic-constants'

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

  const activateIgnition = useCallback(
    (instanceId: string, targetInstanceIds?: string[]) => {
      sendAction('use_ignition', { instanceId, targetInstanceIds })
    },
    [sendAction],
  )

  const setReactive = useCallback(
    (instanceId: string) => {
      sendAction('set_reactive', { instanceId })
    },
    [sendAction],
  )

  const endPhase = useCallback(() => {
    sendAction('end_phase', {})
  }, [sendAction])

  const forfeit = useCallback((reason: WinReason = 'surrender') => {
    sendAction('forfeit', { reason })
  }, [sendAction])

  return { playCard, attack, scaleUp, distributeYield, discardHand, activateIgnition, setReactive, endPhase, forfeit }
}
