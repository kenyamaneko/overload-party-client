import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BackButton } from '@/components/BackButton'
import { LoadingSpinner } from '@/components'
import { useCardList } from '../hooks/useCardList'
import { CardFilterBar } from './CardFilterBar'
import { CardItem } from './CardItem'

/** CardListPage はカード一覧画面を表示します */
export function CardListPage() {
  const { t } = useTranslation('card')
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
    <>
      <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
        <div style={{ marginBottom: 6 }}>
          <BackButton />
        </div>
        <h1 className="text-lg font-bold text-op-primary pt-2">{t('pageTitle')}</h1>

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
          <p className="text-center text-op-text/50 py-12">{t('noCardsFound')}</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {cards.map((card) => (
              <CardItem key={card.card_id} card={card} />
            ))}
          </div>
        )}

        <div className="text-center text-xs text-op-text/30 pb-4">
          {t('cardCount', { count: cards.length })}
        </div>
      </div>

      {/* Card detail overlay (rendered by nested route) */}
      <Outlet />
    </>
  )
}
