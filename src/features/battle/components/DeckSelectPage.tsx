import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components'
import { SectionLabel } from '@/components/SectionLabel'
import { ConnectingDialog } from '@/components/ConnectingDialog'
import { useDeckSelect } from '../hooks/useDeckSelect'

/** DeckSelectPage はバトル前のデッキ選択画面を表示します */
export function DeckSelectPage() {
  const { t } = useTranslation(['battle', 'common'])
  const navigate = useNavigate()
  const { selectedMode, selectedDeckId, setSelectedDeckId, decks, handleStart, isConnecting, cancelConnect } = useDeckSelect()

  return (
    <div className="op-battle-content">
      {/* Header */}
      <div className="op-page-header" style={{ marginBottom: 12 }}>
        <button className="op-back-btn" onClick={() => navigate('/battle')}>
          <svg width="6" height="8" viewBox="0 0 6 8" fill="none">
            <path d="M5 1L1 4L5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          BATTLE
        </button>
        <span className="op-page-title">DECK</span>
        <div className="op-header-spacer-lg" />
      </div>

      <SectionLabel>デッキを選択</SectionLabel>

      {/* Deck list */}
      {decks.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-op-text/50 text-sm mb-4">{t('deckSelect.noValidDecks')}</p>
            <Button variant="default" onClick={() => navigate('/decks')}>
              {t('deckSelect.buildDeck')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto mb-3">
          {decks.map((deck) => {
            const isSelected = selectedDeckId === deck.deck_id
            return (
              <button
                key={deck.deck_id}
                onClick={() => deck.is_valid && setSelectedDeckId(deck.deck_id)}
                disabled={!deck.is_valid}
                className={`op-panel op-select-item ${isSelected ? 'is-selected' : ''} ${!deck.is_valid ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <div className="min-w-0">
                  <div className="op-deck-name">{deck.deck_name}</div>
                  <div className="op-deck-meta">
                    {deck.deck_cards?.reduce((sum, e) => sum + e.count, 0) ?? '—'}枚
                  </div>
                </div>
                {!deck.is_valid && (
                  <span className="text-[9px] text-op-error/60 shrink-0 ml-2">{t('deckSelect.invalidDeck')}</span>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Confirm */}
      <Button
        variant="purple"
        size="lg"
        isWide
        disabled={!selectedDeckId || isConnecting}
        onClick={handleStart}
      >
        {selectedMode === 'npc' ? '確定して進む' : t('deckSelect.startBattle')}
      </Button>

      <ConnectingDialog isOpen={isConnecting} onCancel={cancelConnect} />
    </div>
  )
}
