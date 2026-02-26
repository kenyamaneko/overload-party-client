import { LoadingSpinner } from '@/components'
import { useCardList } from '../hooks/useCardList'
import { CardFilterBar } from './CardFilterBar'
import { CardItem } from './CardItem'

export function CardListPage() {
  const {
    cards,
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
  } = useCardList()

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <h1 className="text-lg font-bold text-op-primary pt-2">Cards</h1>

      <CardFilterBar
        factionFilter={factionFilter}
        onFactionChange={setFactionFilter}
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        ownershipFilter={ownershipFilter}
        onOwnershipChange={setOwnershipFilter}
        sortKey={sortKey}
        onSortChange={setSortKey}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : cards.length === 0 ? (
        <p className="text-center text-op-text/50 py-12">No cards found</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {cards.map((card) => (
            <CardItem key={card.card_no} card={card} />
          ))}
        </div>
      )}

      <div className="text-center text-xs text-op-text/30 pb-4">
        {cards.length} cards
      </div>
    </div>
  )
}
