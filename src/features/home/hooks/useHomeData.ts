import { useEffect } from 'react'
import { usePlayerStore } from '@/stores/playerStore'
import { useCardStore } from '@/stores/cardStore'
import { useDeckStore } from '@/stores/deckStore'

export function useHomeData() {
  const fetchAll = usePlayerStore((s) => s.fetchAll)
  const fetchAllCards = useCardStore((s) => s.fetchAllCards)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)

  useEffect(() => {
    fetchAll()
    fetchAllCards()
    fetchOwnedCards()
    fetchDecks()
  }, [fetchAll, fetchAllCards, fetchOwnedCards, fetchDecks])
}
