import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BackButton } from '@/components/BackButton'
import { useDeckStore } from '@/stores/deckStore'
import { useCardStore } from '@/stores/cardStore'
import { Button, LoadingSpinner } from '@/components'
import { DeckListItem } from './DeckListItem'

/** DeckListPage はデッキ一覧画面を表示します */
export function DeckListPage() {
  const { t } = useTranslation('card')
  const decks = useDeckStore((s) => s.decks)
  const isLoading = useDeckStore((s) => s.isLoading)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)
  const createDeck = useDeckStore((s) => s.createDeck)
  const fetchOwnedCards = useCardStore((s) => s.fetchOwnedCards)
  const ownedCards = useCardStore((s) => s.ownedCards)

  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    fetchDecks()
    if (ownedCards.length === 0) fetchOwnedCards()
  }, [fetchDecks, fetchOwnedCards, ownedCards.length])

  async function handleCreate() {
    setIsCreating(true)
    await createDeck({ deck_name: `New Deck ${decks.length + 1}`, cards: [] })
    setIsCreating(false)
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
          isLoading={isCreating}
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
