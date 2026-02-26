import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components'
import { INITIAL_VALUES } from '@/generated/constants'
import { useDeckEdit } from '../hooks/useDeckEdit'
import { DeckCardPool } from './DeckCardPool'
import { DeckComposition } from './DeckComposition'
import { DeckValidation } from './DeckValidation'

export function DeckEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const deckId = id ? parseInt(id, 10) : NaN

  if (!id || isNaN(deckId)) {
    return (
      <div className="min-h-screen p-6 flex flex-col items-center justify-center">
        <p className="text-op-text/60">No deck ID</p>
        <button onClick={() => navigate('/decks')} className="text-op-accent text-sm mt-2">
          Back to Decks
        </button>
      </div>
    )
  }

  return <DeckEditor deckId={deckId} />
}

function DeckEditor({ deckId }: { deckId: number }) {
  const navigate = useNavigate()
  const {
    deck,
    cards,
    name,
    setName,
    addCard,
    removeCard,
    cardCountInDeck,
    save,
    isSaving,
  } = useDeckEdit(deckId)

  if (!deck) {
    return (
      <div className="min-h-screen p-6 flex flex-col items-center justify-center">
        <p className="text-op-text/60">Deck not found</p>
        <button onClick={() => navigate('/decks')} className="text-op-accent text-sm mt-2">
          Back to Decks
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => navigate('/decks')}
          className="text-op-text/50 text-sm hover:text-op-text transition-colors"
        >
          &larr;
        </button>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-transparent text-lg font-bold text-op-text border-b border-op-primary/20 focus:border-op-primary/50 outline-none flex-1"
          placeholder="Deck Name"
        />
        <Button size="sm" onClick={save} isLoading={isSaving}>
          Save
        </Button>
      </div>

      {/* Validation */}
      <DeckValidation cards={cards} />

      {/* Card Pool */}
      <section>
        <h2 className="text-xs font-semibold text-op-text/50 mb-2">Card Pool (tap to add)</h2>
        <DeckCardPool
          onAdd={addCard}
          cardCountInDeck={cardCountInDeck}
          deckFull={cards.length >= INITIAL_VALUES.deckSize}
        />
      </section>

      {/* Deck Composition */}
      <section>
        <DeckComposition cards={cards} onRemove={removeCard} />
      </section>
    </div>
  )
}
