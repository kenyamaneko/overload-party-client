import { useEffect, useState } from 'react'
import { useDeckStore } from '@/stores/deckStore'
import { useCardStore } from '@/stores/cardStore'
import { Button, LoadingSpinner, Modal } from '@/components'
import { DeckListItem } from './DeckListItem'

export function DeckListPage() {
  const decks = useDeckStore((s) => s.decks)
  const isLoading = useDeckStore((s) => s.isLoading)
  const fetchDecks = useDeckStore((s) => s.fetchDecks)
  const createDeck = useDeckStore((s) => s.createDeck)
  const deleteDeck = useDeckStore((s) => s.deleteDeck)
  const fetchAllCards = useCardStore((s) => s.fetchAllCards)
  const allCards = useCardStore((s) => s.allCards)

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    fetchDecks()
    if (allCards.length === 0) fetchAllCards()
  }, [fetchDecks, fetchAllCards, allCards.length])

  async function handleCreate() {
    setIsCreating(true)
    await createDeck({ deck_name: `New Deck ${decks.length + 1}`, card_ids: [] })
    setIsCreating(false)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    await deleteDeck(deleteTarget)
    setDeleteTarget(null)
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between pt-2">
        <h1 className="text-lg font-bold text-op-primary">Decks</h1>
        <Button
          size="sm"
          onClick={handleCreate}
          isLoading={isCreating}
          disabled={decks.length >= 10}
        >
          + New
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : decks.length === 0 ? (
        <p className="text-center text-op-text/50 py-12">
          No decks yet. Create your first deck!
        </p>
      ) : (
        <div className="space-y-3">
          {decks.map((deck) => (
            <DeckListItem
              key={deck.deck_id}
              deck={deck}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <p className="text-center text-xs text-op-text/30">
        {decks.length}/10 decks
      </p>

      {/* Delete confirmation modal */}
      <Modal isOpen={deleteTarget !== null} onClose={() => setDeleteTarget(null)}>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-op-text mb-2">Delete Deck</h3>
          <p className="text-sm text-op-text/60 mb-4">
            Are you sure? This cannot be undone.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
