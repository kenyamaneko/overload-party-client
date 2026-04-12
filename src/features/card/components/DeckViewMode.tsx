import { useCardStore } from '@/stores/cardStore'
import type { Deck } from '@/types/card'
import { CardSVG } from '@/components/card/CardSVG'
import { toCardSVGData } from '@/components/card/cardUtils'

type DeckEntry = { cardId: string; count: number }

interface Props {
  deck: Deck
  deckEntries: DeckEntry[]
}

/** DeckViewMode はデッキ表示モード切り替えを管理します */
export function DeckViewMode({ deck, deckEntries }: Props) {
  const allCards = useCardStore((s) => s.allCards)

  return (
    <div className="flex-1 overflow-y-auto">
      {/* スリーブ */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-op-border">
        <div className="w-9 h-12 rounded bg-op-bg-darker border border-op-border flex items-center justify-center flex-shrink-0">
          {deck.sleeve_no != null ? (
            <img
              src={`/assets/sleeves/${deck.sleeve_no}.png`}
              alt="sleeve"
              className="w-full h-full object-cover rounded"
            />
          ) : (
            <svg width="14" height="18" viewBox="0 0 14 18" fill="none">
              <rect x="1" y="1" width="12" height="16" rx="1.5" stroke="#353750" strokeWidth="1.2"/>
            </svg>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[9px] text-op-text/40 font-bold tracking-wider uppercase mb-0.5">{'\u30AB\u30FC\u30C9\u30B9\u30EA\u30FC\u30D6'}</p>
          <p className="text-xs font-bold text-op-text truncate">
            {deck.sleeve_no != null ? `\u30B9\u30EA\u30FC\u30D6 #${deck.sleeve_no}` : '\u672A\u8A2D\u5B9A'}
          </p>
        </div>
        <button className="text-[10px] font-bold text-op-accent px-2 py-1 border border-op-accent/25 bg-op-bg-darker flex-shrink-0" style={{ borderRadius: 2 }}>
          {'\u5909\u66F4'}
        </button>
      </div>

      {/* プレイマット */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-op-border">
        <div className="w-12 h-7 rounded bg-op-bg-darker border border-op-border flex-shrink-0 overflow-hidden">
          {deck.playmat_no != null ? (
            <img
              src={`/assets/playmats/${deck.playmat_no}.png`}
              alt="playmat"
              className="w-full h-full object-cover"
            />
          ) : null}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[9px] text-op-text/40 font-bold tracking-wider uppercase mb-0.5">{'\u30D7\u30EC\u30A4\u30DE\u30C3\u30C8'}</p>
          <p className="text-xs font-bold text-op-text truncate">
            {deck.playmat_no != null ? `\u30DE\u30C3\u30C8 #${deck.playmat_no}` : '\u672A\u8A2D\u5B9A'}
          </p>
        </div>
        <button className="text-[10px] font-bold text-op-accent px-2 py-1 border border-op-accent/25 bg-op-bg-darker flex-shrink-0" style={{ borderRadius: 2 }}>
          {'\u5909\u66F4'}
        </button>
      </div>

      {/* カードグリッド */}
      <div className="grid grid-cols-4 gap-1 p-2">
        {deckEntries.map(({ cardId, count }) => {
          const card = allCards.find((c) => c.card_id === cardId)
          if (!card) return null
          return (
            <div key={cardId} className="relative">
              <CardSVG card={toCardSVGData(card)} />
              {count > 1 && (
                <div className="absolute bottom-0 right-0 w-[14px] h-[14px] bg-op-accent flex items-center justify-center">
                  <span className="text-[9px] font-extrabold text-op-bg-dark leading-none">
                    {count}
                  </span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
