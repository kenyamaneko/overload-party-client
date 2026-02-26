import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBattleStore } from '@/stores/battleStore'
import { useDeckStore } from '@/stores/deckStore'
import { wsClient } from '@/lib/ws'

export function useDeckSelect() {
  const navigate = useNavigate()
  const selectedMode = useBattleStore((s) => s.selectedMode)
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)
  const setSelectedDeckId = useBattleStore((s) => s.setSelectedDeckId)
  const decks = useDeckStore((s) => s.decks)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)

  useEffect(() => {
    if (decks.length === 0) fetchDecks()
  }, [decks.length, fetchDecks])

  // Only show valid decks
  const validDecks = decks.filter((d) => d.is_valid)

  function handleStart() {
    if (!selectedDeckId || !selectedMode) return

    if (selectedMode === 'pvp') {
      wsClient.sendMatchmakingStart(selectedDeckId)
      navigate('/matchmaking')
    } else if (selectedMode === 'npc') {
      navigate('/battle/npc-faction')
    }
  }

  return {
    selectedMode,
    selectedDeckId,
    setSelectedDeckId,
    validDecks,
    handleStart,
  }
}
