import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBattleStore } from '@/stores/battleStore'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import { useWSConnect } from '@/hooks/useWSConnect'
import type { WSEnvelope } from '@/types/ws'

/** NPC battle start logic: WS connect, send, wait for response, auto-navigate. */
export function useNpcBattleStart() {
  const navigate = useNavigate()
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)
  const selectedNpcFaction = useBattleStore((s) => s.selectedNpcFaction)
  const currentGameId = useGameStore((s) => s.currentGameId)
  const [isStarting, setIsStarting] = useState(false)
  const waitingForGame = useRef(false)
  const { isConnecting, connectAndRun, cancelConnect } = useWSConnect()

  // Navigate when npc_battle_created sets currentGameId
  useEffect(() => {
    if (waitingForGame.current && currentGameId) {
      waitingForGame.current = false
      setIsStarting(false)
      navigate(`/battle/${currentGameId}`)
    }
  }, [currentGameId, navigate])

  // Reset loading state on WS error
  useEffect(() => {
    const handler = (envelope: WSEnvelope) => {
      if (waitingForGame.current && envelope.type === 'error') {
        waitingForGame.current = false
        setIsStarting(false)
      }
    }
    wsClient.on('message', handler)
    return () => wsClient.off('message', handler)
  }, [])

  function start() {
    if (!selectedDeckId || !selectedNpcFaction) return

    waitingForGame.current = true
    setIsStarting(true)
    useGameStore.getState().setPreparingBattle(true)
    connectAndRun(
      () => { wsClient.sendNPCBattleStart(selectedDeckId, selectedNpcFaction) },
      () => {
        waitingForGame.current = false
        setIsStarting(false)
        useGameStore.getState().setPreparingBattle(false)
      },
    )
  }

  const cancel = useCallback(() => {
    waitingForGame.current = false
    setIsStarting(false)
    cancelConnect()
  }, [cancelConnect])

  return { isStarting: isStarting || isConnecting, start, cancel }
}
