import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDeckStore } from '@/stores/deckStore'
import { useCardStore } from '@/stores/cardStore'
import { useProductStore } from '@/stores/productStore'
import {
  INITIAL_VALUES,
  SELECTABLE_FACTIONS,
  type Restriction,
  type FactionId,
} from '@kenyamaneko/overload-party-game-design-constants'
import type { DeckCardEntry } from '@kenyamaneko/overload-party-api-card'
import { getRestrictionCopyCount } from '@/features/card/restriction'
import { useDeckComposition } from './useDeckComposition'
import { api } from '@/lib/api'
import type { Deck } from '@/types/card'

function entriesToCounts(deck: Deck): Record<string, number> {
  return (deck.deck_cards ?? []).reduce<Record<string, number>>(
    (acc, e) => ({ ...acc, [e.card_id]: (acc[e.card_id] ?? 0) + e.count }),
    {},
  )
}

/**
 * useDeckEdit はデッキ編集 (既存) と新規作成のロジックを管理するフックです。
 * @param deckId 編集対象デッキ ID。null は未保存の新規デッキ
 * @returns デッキ編集の状態と操作
 */
export function useDeckEdit(deckId: number | null) {
  const navigate = useNavigate()

  const decks = useDeckStore((s) => s.decks)
  const updateDeck = useDeckStore((s) => s.updateDeck)
  const createDeck = useDeckStore((s) => s.createDeck)
  const deleteDeck = useDeckStore((s) => s.deleteDeck)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)
  const ownedCards = useCardStore((s) => s.ownedCards)
  const allCards = useCardStore((s) => s.allCards)
  const fetchAllCards = useCardStore((s) => s.fetchAllCards)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)
  const products = useProductStore((s) => s.products)
  const fetchProducts = useProductStore((s) => s.fetchProducts)

  const deck = deckId === null ? undefined : decks.find((d) => d.deck_id === deckId)

  const [isEditing, setIsEditing] = useState(deckId === null)
  const [deckName, setDeckName] = useState(
    deck?.deck_name ?? (deckId === null ? `New Deck ${decks.length + 1}` : ''),
  )
  const [cardCounts, setCardCounts] = useState<Record<string, number>>(
    () => (deck ? entriesToCounts(deck) : {}),
  )
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [ownedFactions, setOwnedFactions] = useState<FactionId[]>([])

  const totalCount = Object.values(cardCounts).reduce((sum, n) => sum + n, 0)
  const isFull = totalCount >= INITIAL_VALUES.deckSize

  const composition = useDeckComposition({
    faction: deck?.faction ?? null,
    productId: deck?.product_id ?? null,
    routineId: deck?.routine_id ?? null,
    specialId: deck?.special_id ?? null,
    hasCards: totalCount > 0,
  })
  const { reset: resetComposition } = composition

  useEffect(() => {
    if (decks.length === 0) fetchDecks()
    if (ownedCards.length === 0) fetchOwnedCards()
    if (allCards.length === 0) fetchAllCards()
    if (products.length === 0) fetchProducts()
  }, [
    decks.length, ownedCards.length, allCards.length, products.length,
    fetchDecks, fetchOwnedCards, fetchAllCards, fetchProducts,
  ])

  // 宣言可能な陣営は所持陣営に絞る (サーバが faction 所有権を最終検証する)
  useEffect(() => {
    let active = true
    api.getMyFactions().then((res) => {
      if (active && res.ok && res.data) {
        const owned = res.data.factions.filter(
          (f): f is FactionId => (SELECTABLE_FACTIONS as readonly string[]).includes(f),
        )
        setOwnedFactions(owned)
      }
    })
    return () => {
      active = false
    }
  }, [])

  // 既存 deck が外から更新されたらビューモード時に同期する
  useEffect(() => {
    if (deck && !isEditing) {
      setDeckName(deck.deck_name)
      setCardCounts(entriesToCounts(deck))
      resetComposition({
        faction: deck.faction,
        productId: deck.product_id,
        routineId: deck.routine_id,
        specialId: deck.special_id,
      })
      setIsDirty(false)
    }
  }, [deck, isEditing, resetComposition])

  const enterEditMode = useCallback(() => {
    if (deck) {
      setDeckName(deck.deck_name)
      setCardCounts(entriesToCounts(deck))
      resetComposition({
        faction: deck.faction,
        productId: deck.product_id,
        routineId: deck.routine_id,
        specialId: deck.special_id,
      })
      setIsDirty(false)
    }
    setIsEditing(true)
  }, [deck, resetComposition])

  const cancelEditMode = useCallback(() => {
    setIsEditing(false)
    setIsDirty(false)
    if (deck) {
      setDeckName(deck.deck_name)
      setCardCounts(entriesToCounts(deck))
      resetComposition({
        faction: deck.faction,
        productId: deck.product_id,
        routineId: deck.routine_id,
        specialId: deck.special_id,
      })
    }
  }, [deck, resetComposition])

  const countInDeck = useCallback((cardId: string) => cardCounts[cardId] ?? 0, [cardCounts])

  const getMaxCopies = useCallback(
    (cardId: string) => {
      const def = allCards.find((c) => c.card_id === cardId) ?? ownedCards.find((c) => c.card_id === cardId)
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
      setCardCounts((prev) => ({ ...prev, [cardId]: (prev[cardId] ?? 0) + 1 }))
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

  const setFaction = useCallback((faction: FactionId) => {
    composition.setFaction(faction)
    setIsDirty(true)
  }, [composition])

  const setProduct = useCallback((productId: string) => {
    composition.setProduct(productId)
    setIsDirty(true)
  }, [composition])

  const setRoutine = useCallback((routineId: string) => {
    composition.setRoutine(routineId)
    setIsDirty(true)
  }, [composition])

  const setSpecial = useCallback((specialId: string) => {
    composition.setSpecial(specialId)
    setIsDirty(true)
  }, [composition])

  const canSave = composition.isComposed && isDirty && !isSaving

  const save = useCallback(async (): Promise<boolean> => {
    const { faction, productId, routineId, specialId } = composition
    // 保存ボタンは isComposed で無効化済み。型上の null 到達を塞ぐ防御ガード。
    if (faction === null || productId === null || routineId === null || specialId === null) {
      return false
    }
    setIsSaving(true)
    try {
      const cards: DeckCardEntry[] = Object.entries(cardCounts).map(([card_id, count]) => ({
        card_id,
        art_no: 0,
        count,
      }))
      const req = {
        deck_name: deckName,
        faction,
        product_id: productId,
        routine_id: routineId,
        special_id: specialId,
        cards,
      }
      if (deckId === null) {
        const created = await createDeck(req)
        if (!created) return false
        setIsDirty(false)
        navigate(`/decks/${created.deck_id}`, { replace: true })
        return true
      }
      const result = await updateDeck(deckId, req)
      if (!result) return false
      setIsDirty(false)
      setIsEditing(false)
      return true
    } finally {
      setIsSaving(false)
    }
  }, [deckId, deckName, cardCounts, composition, createDeck, updateDeck, navigate])

  const handleDelete = useCallback(async (): Promise<boolean> => {
    if (deckId === null) return false
    setIsDeleting(true)
    try {
      return await deleteDeck(deckId)
    } finally {
      setIsDeleting(false)
    }
  }, [deckId, deleteDeck])

  const deckEntries = Object.entries(cardCounts).map(([cardId, count]) => ({ cardId, count }))

  return {
    deck,
    isNew: deckId === null,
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
    composition: {
      faction: composition.faction,
      productId: composition.productId,
      routineId: composition.routineId,
      specialId: composition.specialId,
      isFactionLocked: composition.isFactionLocked,
      availableFactions: ownedFactions,
      availableProducts: composition.availableProducts,
      availableRoutines: composition.availableRoutines,
      availableSpecials: composition.availableSpecials,
      setFaction,
      setProduct,
      setRoutine,
      setSpecial,
    },
    isDirty,
    canSave,
    save,
    isSaving,
    handleDelete,
    isDeleting,
  }
}
