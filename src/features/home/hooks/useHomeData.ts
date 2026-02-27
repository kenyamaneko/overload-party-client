import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { usePlayerStore } from '@/stores/playerStore'
import { useCardStore } from '@/stores/cardStore'
import { useDeckStore } from '@/stores/deckStore'

export function useHomeData() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const fetchAll = usePlayerStore((s) => s.fetchAll)
  const fetchAllCards = useCardStore((s) => s.fetchAllCards)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)

  useEffect(() => {
    if (!isAuthenticated) return
    fetchAll()
    fetchAllCards()
    fetchOwnedCards()
    fetchDecks()
  }, [isAuthenticated, fetchAll, fetchAllCards, fetchOwnedCards, fetchDecks])
}
