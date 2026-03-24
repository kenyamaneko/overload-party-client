import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDeckStore } from '@/stores/deckStore'
import { useCardStore } from '@/stores/cardStore'
import { INITIAL_VALUES } from '@kenyamaneko/overload-party-gamedata/constants'

export function useDeckEdit(deckId: number) {
  const navigate = useNavigate()
  const decks = useDeckStore((s) => s.decks)
  const updateDeck = useDeckStore((s) => s.updateDeck)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)
  const ownedCards = useCardStore((s) => s.ownedCards)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)

  const deck = decks.find((d) => d.deck_id === deckId)
  const [cards, setCards] = useState<string[]>(deck?.card_ids ?? [])
  const [name, setName] = useState(deck?.deck_name ?? '')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (decks.length === 0) fetchDecks()
    if (ownedCards.length === 0) fetchOwnedCards()
  }, [decks.length, ownedCards.length, fetchDecks, fetchOwnedCards])

  // Sync local state when deck data arrives from store
  const deckIdFromStore = deck?.deck_id
  useEffect(() => {
    if (deck) {
      setCards(deck.card_ids ?? [])
      setName(deck.deck_name)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckIdFromStore])

  const addCard = useCallback(
    (cardId: string) => {
      if (cards.length >= INITIAL_VALUES.deckSize) return
      setCards((prev) => [...prev, cardId])
    },
    [cards.length],
  )

  const removeCard = useCallback((cardId: string) => {
    setCards((prev) => {
      const idx = prev.lastIndexOf(cardId)
      if (idx === -1) return prev
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)]
    })
  }, [])

  const cardCountInDeck = useCallback(
    (cardId: string) => cards.filter((c) => c === cardId).length,
    [cards],
  )

  const save = useCallback(async () => {
    setIsSaving(true)
    // Convert flat card_id list to DeckCardEntry[] (group by card_id, variant=0)
    const countMap = new Map<string, number>()
    for (const id of cards) {
      countMap.set(id, (countMap.get(id) ?? 0) + 1)
    }
    const deckCards = Array.from(countMap.entries()).map(([card_id, count]) => ({
      card_id,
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
