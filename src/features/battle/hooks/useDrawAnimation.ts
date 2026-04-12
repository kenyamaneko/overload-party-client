import { useState, useCallback, useRef } from 'react'
import { useGameStore } from '@/stores/gameStore'
import type { ClientGameState } from '@/types/game'

/** useDrawAnimation はドローアニメーションを管理するフックです */
export function useDrawAnimation() {
  const [drawInfo, setDrawInfo] = useState<{ count: number } | null>(null)
  const drawTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const triggerDrawIfNeeded = useCallback((nextState: ClientGameState) => {
    const prevCount = useGameStore.getState().gameState?.myView.hand.length ?? 0
    const nextCount = nextState.myView.hand.length
    if (nextCount > prevCount) {
      setDrawInfo({ count: nextCount - prevCount })
      clearTimeout(drawTimerRef.current)
      drawTimerRef.current = setTimeout(() => setDrawInfo(null), 600)
    }
  }, [])

  const clearTimers = useCallback(() => {
    clearTimeout(drawTimerRef.current)
  }, [])

  return {
    drawInfo,
    triggerDrawIfNeeded,
    clearTimers,
  }
}
