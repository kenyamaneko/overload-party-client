import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components'
import { INITIAL_VALUES } from '@kenyamaneko/overload-party-generated/constants'
import { useDeckEdit } from '../hooks/useDeckEdit'
import { DeckCardPool } from './DeckCardPool'
import { DeckComposition } from './DeckComposition'
import { DeckValidation } from './DeckValidation'

export function DeckEditPage() {
  const { t } = useTranslation('card')
  const { id } = useParams()
  const navigate = useNavigate()

  const deckId = id ? parseInt(id, 10) : NaN

  if (!id || isNaN(deckId)) {
    return (
      <div className="min-h-screen p-6 flex flex-col items-center justify-center">
        <p className="text-op-text/60">{t('deck.noDeckId')}</p>
        <button onClick={() => navigate('/decks')} className="text-op-accent text-sm mt-2">
          {t('deck.backToDecks')}
        </button>
      </div>
    )
  }

  return <DeckEditor deckId={deckId} />
}

function DeckEditor({ deckId }: { deckId: number }) {
  const { t } = useTranslation('card')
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
        <p className="text-op-text/60">{t('deck.deckNotFound')}</p>
        <button onClick={() => navigate('/decks')} className="text-op-accent text-sm mt-2">
          {t('deck.backToDecks')}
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
          placeholder={t('deck.deckNamePlaceholder')}
        />
        <Button size="sm" onClick={save} isLoading={isSaving}>
          {t('common:save')}
        </Button>
      </div>

      {/* Validation */}
      <DeckValidation cards={cards} />

      {/* Card Pool */}
      <section>
        <h2 className="text-xs font-semibold text-op-text/50 mb-2">{t('deck.cardPool')}</h2>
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
