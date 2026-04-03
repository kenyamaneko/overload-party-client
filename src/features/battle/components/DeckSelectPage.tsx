import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Button } from '@/components'
import { ConnectingDialog } from '@/components/ConnectingDialog'
import { useDeckSelect } from '../hooks/useDeckSelect'

export function DeckSelectPage() {
  const { t } = useTranslation(['battle', 'common'])
  const navigate = useNavigate()
  const { selectedMode, selectedDeckId, setSelectedDeckId, decks, handleStart, isConnecting, cancelConnect } = useDeckSelect()

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => navigate('/battle')}
          className="text-op-text/50 text-sm hover:text-op-text transition-colors"
        >
          &larr;
        </button>
        <h1 className="text-lg font-bold text-op-primary">{t('deckSelect.pageTitle')}</h1>
        <span className="text-xs text-op-text/40 ml-auto capitalize">{selectedMode}</span>
      </div>

      {decks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-op-text/50 mb-4">{t('deckSelect.noValidDecks')}</p>
          <Button variant="secondary" onClick={() => navigate('/decks')}>
            {t('deckSelect.buildDeck')}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {decks.map((deck) => (
            <motion.button
              key={deck.deck_id}
              whileTap={deck.is_valid ? { scale: 0.98 } : undefined}
              onClick={() => deck.is_valid && setSelectedDeckId(deck.deck_id)}
              disabled={!deck.is_valid}
              className={`group relative w-full text-left p-4 clip-md transition-colors ${
                !deck.is_valid
                  ? 'bg-op-bg-darker opacity-40 cursor-not-allowed'
                  : selectedDeckId === deck.deck_id
                    ? 'bg-op-primary/10'
                    : 'bg-op-bg-darker'
              }`}
            >
              <div className={`absolute inset-0 clip-md border-2 pointer-events-none transition-colors ${
                !deck.is_valid
                  ? 'border-op-text/10'
                  : selectedDeckId === deck.deck_id
                    ? 'border-op-primary'
                    : 'border-op-primary/10 group-hover:border-op-primary/30'
              }`} />
              <h3 className={`text-sm font-semibold ${deck.is_valid ? 'text-op-text' : 'text-op-text/50'}`}>{deck.deck_name}</h3>
              {!deck.is_valid && (
                <p className="text-xs text-op-error/60 mt-1">{t('deckSelect.invalidDeck')}</p>
              )}
            </motion.button>
          ))}
        </div>
      )}

      <div className="pt-4">
        <Button
          className="w-full"
          disabled={!selectedDeckId || isConnecting}
          onClick={handleStart}
        >
          {selectedMode === 'npc' ? t('deckSelect.selectNpcFaction') : t('deckSelect.startBattle')}
        </Button>
      </div>

      <ConnectingDialog open={isConnecting} onCancel={cancelConnect} />
    </div>
  )
}
