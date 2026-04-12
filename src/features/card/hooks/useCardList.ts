import { useState, useMemo, useEffect } from 'react'
import { useCardStore } from '@/stores/cardStore'
import type { CardType } from '@/types/card'
import type { FactionId } from '@/types/api'

/** SortKey はカード一覧のソートキー型です */
export type SortKey = 'card_id' | 'name' | 'cost' | 'throughput'
/** OwnershipFilter はカード一覧の所持フィルター型です */
export type OwnershipFilter = 'all' | 'owned' | 'not_owned'

/** useCardList はカード一覧のフィルタリングとソートを管理するフックです */
export function useCardList() {
  const allCards = useCardStore((s) => s.allCards)
  const isOwned = useCardStore((s) => s.isOwned)
  const fetchAllCards = useCardStore((s) => s.fetchAllCards)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)
  const isLoading = useCardStore((s) => s.isLoading)

  const [factionFilter, setFactionFilter] = useState<FactionId | 'Neutral' | 'all'>('all')
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all')
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all')
  const [sortKey, setSortKey] = useState<SortKey>('card_id')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (allCards.length === 0) {
      fetchAllCards()
      fetchOwnedCards()
    }
  }, [allCards.length, fetchAllCards, fetchOwnedCards])

  const filteredCards = useMemo(() => {
    let cards = [...allCards]

    if (factionFilter !== 'all') {
      cards = cards.filter((c) => c.faction === factionFilter)
    }

    if (typeFilter !== 'all') {
      cards = cards.filter((c) => c.card_type === typeFilter)
    }

    if (ownershipFilter === 'owned') {
      cards = cards.filter((c) => isOwned(c.card_id))
    } else if (ownershipFilter === 'not_owned') {
      cards = cards.filter((c) => !isOwned(c.card_id))
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      cards = cards.filter(
        (c) =>
          c.card_name.toLowerCase().includes(q) ||
          c.effect_text.toLowerCase().includes(q),
      )
    }

    cards.sort((a, b) => {
      switch (sortKey) {
        case 'name':
          return a.card_name.localeCompare(b.card_name)
        case 'cost':
          return a.deploy_turns - b.deploy_turns
        case 'throughput': {
          const aVal = 'throughput' in a.stats ? a.stats.throughput : a.stats.yield
          const bVal = 'throughput' in b.stats ? b.stats.throughput : b.stats.yield
          return bVal - aVal
        }
        default:
          return a.card_id.localeCompare(b.card_id)
      }
    })

    return cards
  }, [allCards, factionFilter, typeFilter, ownershipFilter, sortKey, searchQuery, isOwned])

  return {
    cards: filteredCards,
    isLoading,
    factionFilter,
    setFactionFilter,
    typeFilter,
    setTypeFilter,
    ownershipFilter,
    setOwnershipFilter,
    sortKey,
    setSortKey,
    searchQuery,
    setSearchQuery,
  }
}
