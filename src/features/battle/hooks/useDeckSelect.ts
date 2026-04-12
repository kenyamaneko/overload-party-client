import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBattleStore } from '@/stores/battleStore'
import { useDeckStore } from '@/stores/deckStore'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import { useWSConnect } from '@/hooks/useWSConnect'

/** useDeckSelect はバトル前のデッキ選択ロジックを管理するフックです */
export function useDeckSelect() {
  const navigate = useNavigate()
  const selectedMode = useBattleStore((s) => s.selectedMode)
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)
  const setSelectedDeckId = useBattleStore((s) => s.setSelectedDeckId)
  const decks = useDeckStore((s) => s.decks)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)
  const { isConnecting, connectAndRun, cancelConnect } = useWSConnect()

  useEffect(() => {
    if (decks.length === 0) fetchDecks()
  }, [decks.length, fetchDecks])

  function handleStart() {
    if (!selectedDeckId || !selectedMode) return

    if (selectedMode === 'pvp') {
      useGameStore.getState().setInQueue(true)
      connectAndRun(
        () => {
          wsClient.sendMatchmakingStart(selectedDeckId)
          navigate('/matchmaking')
        },
        () => { useGameStore.getState().setInQueue(false) },
      )
    } else if (selectedMode === 'npc') {
      navigate('/battle/npc-faction')
    }
  }

  return {
    selectedMode,
    selectedDeckId,
    setSelectedDeckId,
    decks,
    handleStart,
    isConnecting,
    cancelConnect,
  }
}
