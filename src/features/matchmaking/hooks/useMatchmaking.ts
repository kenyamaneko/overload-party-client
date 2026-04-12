import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'
import { wsClient } from '@/lib/ws'

/** useMatchmaking はマッチメイキングの開始/キャンセルを管理するフックです */
export function useMatchmaking() {
  const navigate = useNavigate()
  const currentGameId = useGameStore((s) => s.currentGameId)
  const resetGame = useGameStore((s) => s.resetGame)
  const battleReset = useBattleStore((s) => s.reset)
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined)

  // matchmaking_start is sent by handleStart (event handler) before navigating here.
  // アンマウント時に matchmaking_cancel を送信するクリーンアップ専用 effect
  useEffect(() => {
    return () => {
      wsClient.sendMatchmakingCancel()
    }
  }, [])

  // 経過時間タイマー
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1)
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // match_found を監視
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
