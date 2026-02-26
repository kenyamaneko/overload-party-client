import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'
import { wsClient } from '@/lib/ws'

export function useMatchmaking() {
  const navigate = useNavigate()
  const currentGameId = useGameStore((s) => s.currentGameId)
  const resetGame = useGameStore((s) => s.resetGame)
  const battleReset = useBattleStore((s) => s.reset)
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined)

  // matchmaking_start is sent by handleStart (event handler) before navigating here.
  // This effect only handles cleanup: send matchmaking_cancel on unmount.
  useEffect(() => {
    return () => {
      wsClient.sendMatchmakingCancel()
    }
  }, [])

  // Elapsed timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1)
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Watch for match found
  useEffect(() => {
    if (currentGameId) {
      navigate(`/battle/${currentGameId}`)
    }
  }, [currentGameId, navigate])

  const cancel = useCallback(() => {
    resetGame()
    battleReset()
    navigate('/battle')
  }, [resetGame, battleReset, navigate])

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return { elapsed, formatTime, cancel }
}
