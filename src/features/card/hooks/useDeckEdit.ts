import { useState, useCallback, useEffect } from 'react'
import { useDeckStore } from '@/stores/deckStore'
import { useCardStore } from '@/stores/cardStore'
import { INITIAL_VALUES, type Restriction } from '@kenyamaneko/overload-party-game-design-constants'
import { getRestrictionCopyCount } from '@/features/card/restriction'
import type { Deck, DeckCardEntry } from '@/types/card'

function entriesToCounts(deck: Deck): Record<string, number> {
  return (deck.deck_cards ?? []).reduce<Record<string, number>>(
    (acc, e) => ({ ...acc, [e.card_id]: (acc[e.card_id] ?? 0) + e.count }),
    {},
  )
}

/** useDeckEdit はデッキ編集のロジックを管理するフックです */
export function useDeckEdit(deckId: number) {
  const decks = useDeckStore((s) => s.decks)
  const updateDeck = useDeckStore((s) => s.updateDeck)
  const deleteDeck = useDeckStore((s) => s.deleteDeck)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)
  const ownedCards = useCardStore((s) => s.ownedCards)
  const allCards = useCardStore((s) => s.allCards)
  const fetchAllCards = useCardStore((s) => s.fetchAllCards)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)

  const deck = decks.find((d) => d.deck_id === deckId)

  const [isEditing, setIsEditing] = useState(false)
  const [deckName, setDeckName] = useState(deck?.deck_name ?? '')
  const [cardCounts, setCardCounts] = useState<Record<string, number>>(
    () => (deck ? entriesToCounts(deck) : {}),
  )
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (decks.length === 0) fetchDecks()
    if (ownedCards.length === 0) fetchOwnedCards()
    if (allCards.length === 0) fetchAllCards()
  }, [decks.length, ownedCards.length, allCards.length, fetchDecks, fetchOwnedCards, fetchAllCards])

  // deck が外から更新されたら同期（ビューモード時のみ）
  useEffect(() => {
    if (deck && !isEditing) {
      setDeckName(deck.deck_name)
      setCardCounts(entriesToCounts(deck))
      setIsDirty(false)
    }
  }, [deck, isEditing])

  const enterEditMode = useCallback(() => {
    if (deck) {
      setDeckName(deck.deck_name)
      setCardCounts(entriesToCounts(deck))
      setIsDirty(false)
    }
    setIsEditing(true)
  }, [deck])

  const cancelEditMode = useCallback(() => {
    setIsEditing(false)
    setIsDirty(false)
    if (deck) {
      setDeckName(deck.deck_name)
      setCardCounts(entriesToCounts(deck))
    }
  }, [deck])

  const totalCount = Object.values(cardCounts).reduce((sum, n) => sum + n, 0)
  const isFull = totalCount >= INITIAL_VALUES.deckSize

  const countInDeck = useCallback(
    (cardId: string) => cardCounts[cardId] ?? 0,
    [cardCounts],
  )

  const getMaxCopies = useCallback(
    (cardId: string) => {
      const def = allCards.find((c) => c.card_id === cardId)
        ?? ownedCards.find((c) => c.card_id === cardId)
      if (!def) return 0
      return getRestrictionCopyCount(def.restriction as Restriction)
    },
    [allCards, ownedCards],
  )

  const canAdd = useCallback(
    (cardId: string) => !isFull && (cardCounts[cardId] ?? 0) < getMaxCopies(cardId),
    [cardCounts, isFull, getMaxCopies],
  )

  const addCard = useCallback(
    (cardId: string) => {
      if (!canAdd(cardId)) return
      setCardCounts((prev) => ({
        ...prev,
        [cardId]: (prev[cardId] ?? 0) + 1,
      }))
      setIsDirty(true)
    },
    [canAdd],
  )

  const removeCard = useCallback((cardId: string) => {
    setCardCounts((prev) => {
      const current = prev[cardId] ?? 0
      if (current <= 1) {
        const next = { ...prev }
        delete next[cardId]
        return next
      }
      return { ...prev, [cardId]: current - 1 }
    })
    setIsDirty(true)
  }, [])

  const handleNameChange = useCallback((name: string) => {
    setDeckName(name)
    setIsDirty(true)
  }, [])

  const save = useCallback(async (): Promise<boolean> => {
    setIsSaving(true)
    try {
      const cards: DeckCardEntry[] = Object.entries(cardCounts).map(([card_id, count]) => ({
        card_id,
        art_no: 0,
        count,
      }))
      const result = await updateDeck(deckId, { deck_name: deckName, cards })
      if (result) {
        setIsDirty(false)
        setIsEditing(false)
        return true
      }
      return false
    } finally {
      setIsSaving(false)
    }
  }, [deckId, deckName, cardCounts, updateDeck])

  const handleDelete = useCallback(async (): Promise<boolean> => {
    setIsDeleting(true)
    try {
      return await deleteDeck(deckId)
    } finally {
      setIsDeleting(false)
    }
  }, [deckId, deleteDeck])

  const deckEntries = Object.entries(cardCounts).map(([cardId, count]) => ({
    cardId,
    count,
  }))

  return {
    deck,
    isEditing,
    enterEditMode,
    cancelEditMode,
    deckName,
    handleNameChange,
    deckEntries,
    addCard,
    removeCard,
    countInDeck,
    canAdd,
    totalCount,
    isFull,
    isDirty,
    save,
    isSaving,
    handleDelete,
    isDeleting,
  }
}
