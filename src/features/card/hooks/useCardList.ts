import { useState, useMemo, useEffect } from 'react'
import { useCardStore } from '@/stores/cardStore'
import type { CardType, FactionId } from '@kenyamaneko/overload-party-game-design-constants'

/** SortKey はカード一覧のソートキー型です */
export type SortKey = 'card_id' | 'name' | 'cost' | 'throughput'
/** OwnershipFilter はカード一覧の所持フィルター型です */
export type OwnershipFilter = 'all' | 'owned' | 'not_owned'

/** extractThroughputOrYield は opaque stats から ComputeStats.throughput または DataStats.yield を取得します */
function extractThroughputOrYield(stats: { [key: string]: unknown }): number {
  const throughput = stats.throughput
  if (typeof throughput === 'number') return throughput
  const yieldVal = stats.yield
  if (typeof yieldVal === 'number') return yieldVal
  throw new Error('stats must have either throughput (Compute) or yield (Data) field')
}

/** useCardList の引数。 */
interface UseCardListOptions {
  /** 指定時はカードプールを宣言陣営 + Neutral に固定し、陣営フィルタを無効化する。 */
  factionLock?: FactionId
}

/** useCardList はカード一覧のフィルタリングとソートを管理するフックです */
export function useCardList({ factionLock }: UseCardListOptions = {}) {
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

    if (factionLock) {
      cards = cards.filter((c) => c.faction === factionLock || c.faction === 'Neutral')
    } else if (factionFilter !== 'all') {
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
          // openapi schema で effect_text は optional のため未設定は空扱いとする。
          (c.effect_text ?? '').toLowerCase().includes(q),
      )
    }

    cards.sort((a, b) => {
      switch (sortKey) {
        case 'name':
          return a.card_name.localeCompare(b.card_name)
        case 'cost':
          return a.deploy_turns - b.deploy_turns
        case 'throughput': {
          // openapi の opaque stats を ComputeStats / DataStats いずれかに narrow するため数値抽出。
          const aVal = extractThroughputOrYield(a.stats)
          const bVal = extractThroughputOrYield(b.stats)
          return bVal - aVal
        }
        default:
          return a.card_id.localeCompare(b.card_id)
      }
    })

    return cards
  }, [allCards, factionLock, factionFilter, typeFilter, ownershipFilter, sortKey, searchQuery, isOwned])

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
