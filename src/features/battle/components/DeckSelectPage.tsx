import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components'
import { useDeckSelect } from '../hooks/useDeckSelect'

export function DeckSelectPage() {
  const navigate = useNavigate()
  const { selectedMode, selectedDeckId, setSelectedDeckId, validDecks, handleStart } = useDeckSelect()

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => navigate('/battle')}
          className="text-op-text/50 text-sm hover:text-op-text transition-colors"
        >
          &larr;
        </button>
        <h1 className="text-lg font-bold text-op-primary">Select Deck</h1>
        <span className="text-xs text-op-text/40 ml-auto capitalize">{selectedMode}</span>
      </div>

      {validDecks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-op-text/50 mb-4">No valid decks available</p>
          <Button variant="secondary" onClick={() => navigate('/decks')}>
            Build a Deck
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {validDecks.map((deck) => (
            <motion.button
              key={deck.deck_id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedDeckId(deck.deck_id)}
              className={`w-full text-left rounded-xl p-4 border-2 transition-colors ${
                selectedDeckId === deck.deck_id
                  ? 'border-op-primary bg-op-primary/10'
                  : 'border-op-primary/10 bg-op-bg-darker hover:border-op-primary/30'
              }`}
            >
              <h3 className="text-sm font-semibold text-op-text">{deck.deck_name}</h3>
              <p className="text-xs text-op-text/50">{deck.card_nos?.length ?? 0} cards</p>
            </motion.button>
          ))}
        </div>
      )}

      <div className="pt-4">
        <Button
          className="w-full"
          disabled={!selectedDeckId}
          onClick={handleStart}
        >
          {selectedMode === 'npc' ? 'Select NPC Faction' : 'Start Battle'}
        </Button>
      </div>
    </div>
  )
}
