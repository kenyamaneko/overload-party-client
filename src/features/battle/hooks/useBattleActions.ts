import { useCallback } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import type { CardPosition } from '@/types/ws'
import type { GameActionType, Rank } from '@/generated/constants'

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
    (componentInstanceId: string, targetRank: Exclude<Rank, 'small'>, instanceFamily?: string) => {
      sendAction('scale_up', { componentInstanceId, targetRank, instanceFamily })
    },
    [sendAction],
  )

  const endPhase = useCallback(() => {
    sendAction('end_phase', {})
  }, [sendAction])

  return { playCard, attack, scaleUp, endPhase }
}
