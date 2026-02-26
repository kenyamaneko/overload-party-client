import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDeckStore } from '@/stores/deckStore'
import { useCardStore } from '@/stores/cardStore'
import { INITIAL_VALUES } from '@/generated/constants'

export function useDeckEdit(deckId: string) {
  const navigate = useNavigate()
  const decks = useDeckStore((s) => s.decks)
  const updateDeck = useDeckStore((s) => s.updateDeck)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)
  const allCards = useCardStore((s) => s.allCards)
  const fetchAllCards = useCardStore((s) => s.fetchAllCards)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)

  const deck = decks.find((d) => d.deck_id === deckId)
  const [cards, setCards] = useState<number[]>(deck?.card_nos ?? [])
  const [name, setName] = useState(deck?.deck_name ?? '')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (decks.length === 0) fetchDecks()
    if (allCards.length === 0) {
      fetchAllCards()
      fetchOwnedCards()
    }
  }, [decks.length, allCards.length, fetchDecks, fetchAllCards, fetchOwnedCards])

  // Sync local state when deck data arrives from store
  const deckIdFromStore = deck?.deck_id
  useEffect(() => {
    if (deck) {
      setCards(deck.card_nos ?? [])
      setName(deck.deck_name)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckIdFromStore])

  const addCard = useCallback(
    (cardNo: number) => {
      if (cards.length >= INITIAL_VALUES.deckSize) return
      setCards((prev) => [...prev, cardNo])
    },
    [cards.length],
  )

  const removeCard = useCallback((cardNo: number) => {
    setCards((prev) => {
      const idx = prev.lastIndexOf(cardNo)
      if (idx === -1) return prev
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)]
    })
  }, [])

  const cardCountInDeck = useCallback(
    (cardNo: number) => cards.filter((c) => c === cardNo).length,
    [cards],
  )

  const save = useCallback(async () => {
    setIsSaving(true)
    // Convert flat card_no list to DeckCardEntry[] (group by card_no, variant=0)
    const countMap = new Map<number, number>()
    for (const no of cards) {
      countMap.set(no, (countMap.get(no) ?? 0) + 1)
    }
    const deckCards = Array.from(countMap.entries()).map(([card_no, count]) => ({
      card_no,
      illustration_variant: 0,
      count,
    }))
    await updateDeck(deckId, { deck_name: name, cards: deckCards })
    setIsSaving(false)
    navigate('/decks')
  }, [deckId, name, cards, updateDeck, navigate])

  return {
    deck,
    cards,
    name,
    setName,
    addCard,
    removeCard,
    cardCountInDeck,
    save,
    isSaving,
  }
}
