import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { BackButton } from '@/components/BackButton'
import { useDeckStore } from '@/stores/deckStore'
import { useCardStore } from '@/stores/cardStore'
import { useProductStore } from '@/stores/productStore'
import { Button, LoadingSpinner } from '@/components'
import { DeckListItem } from './DeckListItem'
import { NEW_DECK_ROUTE_SEGMENT } from '../deckRoutes'

/** DeckListPage はデッキ一覧画面を表示します */
export function DeckListPage() {
  const { t } = useTranslation('card')
  const navigate = useNavigate()
  const decks = useDeckStore((s) => s.decks)
  const isLoading = useDeckStore((s) => s.isLoading)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)
  const ownedCards = useCardStore((s) => s.ownedCards)
  const products = useProductStore((s) => s.products)
  const fetchProducts = useProductStore((s) => s.fetchProducts)

  useEffect(() => {
    fetchDecks()
    if (ownedCards.length === 0) fetchOwnedCards()
    if (products.length === 0) fetchProducts()
  }, [fetchDecks, fetchOwnedCards, ownedCards.length, fetchProducts, products.length])

  function handleCreate() {
    navigate(`/decks/${NEW_DECK_ROUTE_SEGMENT}`)
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div style={{ marginBottom: 6 }}>
        <BackButton />
      </div>
      <div className="flex items-center justify-between pt-2">
        <h1 className="text-lg font-bold text-op-primary">{t('deck.pageTitle')}</h1>
        <Button
          size="sm"
          onClick={handleCreate}
          disabled={decks.length >= 10}
        >
          {t('deck.new')}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : decks.length === 0 ? (
        <p className="text-center text-op-text/50 py-12">
          {t('deck.emptyState')}
        </p>
      ) : (
        <div className="space-y-3">
          {decks.map((deck) => (
            <DeckListItem
              key={deck.deck_id}
              deck={deck}
            />
          ))}
        </div>
      )}

      <p className="text-center text-xs text-op-text/30">
        {t('deck.deckCount', { count: decks.length })}
      </p>
    </div>
  )
}
