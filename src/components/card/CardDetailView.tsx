import { useState } from 'react'
import type { CardDefinition } from '@/types/card'
import { getFactionDisplay } from '@/lib/factions'
import { isResourceType } from '@kenyamaneko/overload-party-generated/constants'
import { isDataType } from '@/lib/cardTypes'
import { TerminalTitleBar } from './TerminalTitleBar'
import { FactionStripe } from './FactionStripe'
import { CardIllustration } from './CardIllustration'
import { CardTypeBadge } from './CardTypeBadge'
import { SectionLabel } from './SectionLabel'
import { StatGaugeTP, StatGaugeAV } from './StatGauges'
import { mixBorderColor } from './colorUtils'

interface CardDetailViewProps {
  card: CardDefinition
  ownedCount?: number
}

export function CardDetailView({ card, ownedCount }: CardDetailViewProps) {
  const [detailOpen, setDetailOpen] = useState(false)
  const faction = card.faction ?? 'Neutral'
  const { theme } = getFactionDisplay(faction)
  const isResource = isResourceType(card.card_type)
  const isDB = isDataType(card.card_type)
  const hasEffect = card.effect_text && card.effect_text.length > 0
  const borderColor = mixBorderColor(theme.primary, 0.3)

  return (
    <div
      className="relative select-none"
      style={{ width: '100%' }}
    >
      <div
        className="w-full overflow-hidden flex flex-col relative"
        style={{
          aspectRatio: '1 / 1.4',
          background: theme.bg,
          border: `1px solid ${borderColor}`,
          borderRadius: 7,
        }}
      >
        {/* Top glow overlay */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{ background: `linear-gradient(180deg, ${theme.glow} 0%, transparent 40%)` }}
        />

        {/* Titlebar — 6% */}
        <div className="relative z-[1]" style={{ height: '6%', minHeight: 0 }}>
          <TerminalTitleBar
            filename={`card_${String(card.card_no).padStart(3, '0')}.yaml`}
            theme={theme}
            size="md"
          />
        </div>

        {/* Illustration — 50% */}
        <div className="relative z-[1]" style={{ height: '50%', minHeight: 0 }}>
          <CardIllustration cardNo={card.card_no} theme={theme} />
          {/* Type badge + scalability */}
          <div className="absolute flex items-center" style={{ top: 8, left: 8, gap: 4 }}>
            <CardTypeBadge cardType={card.card_type} size="md" />
            {card.resizable && (
              <span
                className="font-mono font-bold"
                style={{
                  fontSize: 10,
                  padding: '3px 6px',
                  borderRadius: 3,
                  background: 'rgba(130,177,255,0.15)',
                  color: '#82b1ff',
                  border: '1px solid rgba(130,177,255,0.3)',
                }}
              >
                R
              </span>
            )}
            {card.elastic && (
              <span
                className="font-mono font-bold"
                style={{
                  fontSize: 10,
                  padding: '3px 6px',
                  borderRadius: 3,
                  background: 'rgba(255,215,64,0.15)',
                  color: '#ffd740',
                  border: '1px solid rgba(255,215,64,0.3)',
                }}
              >
                E
              </span>
            )}
          </div>
        </div>

        {/* Stripe — 1% */}
        <div className="relative z-[1]" style={{ height: '1%', minHeight: 0 }}>
          <FactionStripe faction={faction} theme={theme} />
        </div>

        {/* SYSTEM INFO section — 14% */}
        <div className="relative z-[1] flex flex-col" style={{ height: '14%', minHeight: 0 }}>
          <SectionLabel label="SYSTEM INFO" theme={theme} />
          <div className="flex-1 flex flex-col justify-center overflow-hidden" style={{ padding: '0 10px' }}>
            <div
              className="font-bold text-white leading-tight"
              style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: 12, marginBottom: 1 }}
            >
              {card.card_name}
            </div>
            <div style={{ fontSize: 9, color: '#ccc', letterSpacing: 0.5 }}>
              {card.resource_label
                ? `${faction} ${card.resource_label}`
                : `${faction} ${card.card_type}`}
            </div>
          </div>
        </div>

        {/* EFFECT section — 10% */}
        <div className="relative z-[1] flex flex-col" style={{ height: '10%', minHeight: 0 }}>
          <SectionLabel label="EFFECT" theme={theme} />
          {hasEffect ? (
            <div
              className="flex-1 flex items-center overflow-hidden cursor-pointer"
              style={{ padding: '0 10px', gap: 5 }}
              onClick={() => setDetailOpen(!detailOpen)}
            >
              <span style={{ fontSize: 8, color: '#28c840', flexShrink: 0 }}>$</span>
              <span
                className="truncate"
                style={{
                  fontFamily: "'Noto Sans JP', sans-serif",
                  fontSize: 10,
                  fontWeight: 700,
                  color: theme.secondary,
                  flex: 1,
                }}
              >
                {card.effect_text}
              </span>
              <span style={{ fontSize: 7, color: '#444', letterSpacing: 1, flexShrink: 0 }}>▼</span>
            </div>
          ) : (
            <div className="flex-1 flex items-center overflow-hidden" style={{ padding: '0 10px' }}>
              <span style={{ fontSize: 9, color: '#ccc', fontStyle: 'italic' }}>// no effect</span>
            </div>
          )}
        </div>

        {/* STATS section — 19% */}
        <div className="relative z-[1] flex flex-col" style={{ height: '19%', minHeight: 0 }}>
          <SectionLabel label="STATS" theme={theme} />
          {isResource ? (
            <div className="flex-1 flex flex-col justify-center overflow-hidden" style={{ padding: '0 14px', gap: 5, background: theme.tint, borderRadius: '0 0 6px 6px' }}>
              {/* Row 1: TP/YD gauge(45%) + 維持費(35%) + デプロイターン(20%) */}
              <div className="flex items-center" style={{ gap: 0 }}>
                <div style={{ width: '45%' }}>
                  <StatGaugeTP
                    value={card.stats.throughput}
                    scalable={card.elastic}
                    label={isDB ? 'Yield' : 'スループット'}
                    size="md"
                  />
                </div>
                <div className="flex flex-col items-center justify-center" style={{ width: '35%', gap: 2 }}>
                  <span style={{ fontSize: 9, color: '#aaa' }}>維持費</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: '#42a5f5', lineHeight: 1 }}>{card.stats.maintenance_cost}</span>
                </div>
                <div className="flex flex-col items-center justify-center" style={{ width: '20%', gap: 1, borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ fontSize: 8, color: '#aaa' }}>デプロイ</span>
                  <span style={{ fontSize: 8, color: '#aaa' }}>ターン</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: '#ffa726', lineHeight: 1 }}>{card.stats.deploy_turn}</span>
                </div>
              </div>
              {/* Row 2: AV gauge(45%) + SLAペナルティ(35%) */}
              <div className="flex items-center" style={{ gap: 0 }}>
                <div style={{ width: '45%' }}>
                  <StatGaugeAV
                    current={card.stats.availability}
                    max={card.stats.availability}
                    label="可用性"
                    size="md"
                  />
                </div>
                <div className="flex flex-col items-center justify-center" style={{ width: '35%', gap: 2 }}>
                  <span style={{ fontSize: 9, color: '#aaa' }}>SLAペナルティ</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: '#b388ff', lineHeight: 1 }}>{card.stats.sla_penalty}</span>
                </div>
                <div style={{ width: '20%' }} />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center overflow-hidden" style={{ padding: '0 10px' }}>
              <span style={{ fontSize: 9, color: '#ccc', fontStyle: 'italic' }}>// no stats</span>
            </div>
          )}
        </div>
      </div>

      {/* Detail panel (slide-up overlay) */}
      <div
        className="absolute bottom-0 left-0 right-0 overflow-y-auto transition-all"
        style={{
          background: 'rgba(8, 8, 12, 0.88)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: `1px solid ${theme.border}`,
          borderRadius: '0 0 7px 7px',
          zIndex: 10,
          maxHeight: detailOpen ? '85%' : 0,
          opacity: detailOpen ? 1 : 0,
          pointerEvents: detailOpen ? 'auto' : 'none',
          transition: 'max-height 0.35s cubic-bezier(0.4,0,0.2,1), opacity 0.25s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: '8px 12px 10px' }}>
          {/* Close button */}
          <div className="flex justify-end" style={{ marginBottom: 4 }}>
            <button
              onClick={() => setDetailOpen(false)}
              className="transition-colors"
              style={{
                fontSize: 7,
                letterSpacing: 1,
                color: '#555',
                padding: '2px 6px',
                borderRadius: 3,
                border: '1px solid #333',
                background: 'transparent',
                cursor: 'pointer',
              }}
            >
              ✕ CLOSE
            </button>
          </div>

          {/* Prompt */}
          <div style={{ fontSize: 9, color: '#999', marginBottom: 5 }}>
            <span style={{ color: '#28c840' }}>$</span> cat <span style={{ color: theme.secondary }}>effect.log</span>
          </div>

          {/* Effect text */}
          {hasEffect ? (
            <div style={{ marginBottom: 10 }}>
              <div
                style={{
                  fontFamily: "'Noto Sans JP', sans-serif",
                  fontSize: 10,
                  lineHeight: 1.7,
                  color: '#bbb',
                }}
              >
                {card.effect_text}
                <span
                  style={{
                    display: 'inline-block',
                    width: 6,
                    height: 11,
                    background: theme.primary,
                    marginLeft: 2,
                    verticalAlign: 'middle',
                    animation: 'cursor-blink 1s step-end infinite',
                    opacity: 0.7,
                  }}
                />
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 10, color: '#555', marginBottom: 10 }}>
              No special effect assigned.
              <span
                style={{
                  display: 'inline-block',
                  width: 6,
                  height: 11,
                  background: theme.primary,
                  marginLeft: 2,
                  verticalAlign: 'middle',
                  animation: 'cursor-blink 1s step-end infinite',
                  opacity: 0.7,
                }}
              />
            </div>
          )}

          {/* Origin info */}
          <div
            className="flex justify-between"
            style={{
              marginTop: 10,
              paddingTop: 8,
              borderTop: `1px solid ${theme.border}`,
              fontSize: 8,
              color: '#444',
            }}
          >
            <span>#{card.card_no}</span>
            {ownedCount != null && <span>所持: {ownedCount}</span>}
            <span>{faction} {card.card_type}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
