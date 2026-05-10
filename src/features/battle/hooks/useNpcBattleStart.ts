import { useState, useEffect, useRef, useCallback, useEffectEvent } from 'react'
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
  const selectedNpcModel = useBattleStore((s) => s.selectedNpcModel)
  const currentGameId = useGameStore((s) => s.currentGameId)
  const [isStarting, setIsStarting] = useState(false)
  const waitingForGame = useRef(false)
  const { isConnecting, connectAndRun, cancelConnect } = useWSConnect()

  // navigate 失敗 / StrictMode 残留時に loading 状態が残らないよう setIsStarting(false) を明示する
  const handleGameCreated = useEffectEvent(() => {
    waitingForGame.current = false
    setIsStarting(false)
    if (currentGameId) navigate(`/battle/${currentGameId}`)
  })

  useEffect(() => {
    if (waitingForGame.current && currentGameId) {
      handleGameCreated()
    }
  }, [currentGameId])

  // WS エラー時にローディング状態をリセット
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
    if (!selectedDeckId || !selectedNpcModel) return

    waitingForGame.current = true
    setIsStarting(true)
    useGameStore.getState().setPreparingBattle(true)
    connectAndRun(
      () => { wsClient.sendNPCBattleStart(selectedDeckId, selectedNpcModel) },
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
