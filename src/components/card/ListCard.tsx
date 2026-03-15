import type { CSSProperties } from 'react'
import type { CardDefinition } from '@/types/card'
import { getFactionDisplay } from '@/lib/factions'
import { isDataType } from '@/lib/cardTypes'
import { getCardImageUrl } from '@/lib/assets/cardImage'
import { isResourceType } from '@kenyamaneko/overload-party-generated/constants'
import { FactionStripe } from './FactionStripe'
import { mixHexColor, mixBorderColor } from './colorUtils'

interface ListCardProps {
  card: CardDefinition
  className?: string
  style?: CSSProperties
}

export function ListCard({ card, className = '', style }: ListCardProps) {
  const faction = card.faction ?? 'Neutral'
  const { theme } = getFactionDisplay(faction)
  const isResource = isResourceType(card.card_type)
  const isDB = isDataType(card.card_type)
  const borderColor = mixBorderColor(theme.primary, 0.25)
  const titlebarBg = mixHexColor(theme.primary, theme.surface, 0.08)

  return (
    <div
      className={`w-full aspect-[1/1.4] overflow-hidden flex flex-col transition-[border-color,box-shadow] duration-300 ${className}`}
      style={{
        background: theme.bg,
        border: `1px solid ${borderColor}`,
        borderRadius: 5,
        ...style,
      }}
    >
      {/* Titlebar — 5% */}
      <div
        className="flex items-center justify-between"
        style={{
          padding: '0 6px',
          height: '5%',
          minHeight: 0,
          background: titlebarBg,
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <div className="flex" style={{ gap: 2 }}>
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#ff5f57', display: 'block' }} />
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#ffbd2e', display: 'block' }} />
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#28c840', display: 'block' }} />
        </div>
        <span className="font-mono" style={{ fontSize: 6, color: theme.secondary, opacity: 0.5 }}>
          #{card.card_no}
        </span>
      </div>

      {/* Illustration — 50% */}
      <div
        className="overflow-hidden"
        style={{
          height: '50%',
          minHeight: 0,
          background: `radial-gradient(ellipse at center, ${theme.glow} 0%, transparent 65%)`,
        }}
      >
        <img
          src={getCardImageUrl(card.card_no)}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
          draggable={false}
        />
      </div>

      {/* Stripe — 1% */}
      <FactionStripe faction={faction} theme={theme} height={1} />

      {/* Bottom area — 44% */}
      <div
        className="flex flex-col justify-center overflow-hidden"
        style={{ height: '44%', minHeight: 0, padding: '3px 5px 4px' }}
      >
        {/* Name */}
        <div
          className="font-bold text-white text-center truncate"
          style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: 8, marginBottom: card.resource_label ? 0 : 2 }}
        >
          {card.card_name}
        </div>
        {card.resource_label && (
          <div
            className="text-center truncate"
            style={{ fontSize: 6, color: '#999', marginBottom: 1 }}
          >
            {card.resource_label}
          </div>
        )}

        {isResource ? (
          <>
            {/* Row 1: TP/YD(50%) + MC(30%) + DT(20%) */}
            <div className="flex items-baseline" style={{ marginTop: 2 }}>
              <div className="flex items-baseline" style={{ width: '45%', gap: 1, minWidth: 0 }}>
                <span style={{ fontSize: 5, letterSpacing: 0.5, color: '#555', fontWeight: 600, flexShrink: 0 }}>{isDB ? 'YD' : 'TP'}</span>
                {card.elastic ? (
                  <div className="flex items-baseline" style={{ gap: 1 }}>
                    <span style={{ fontSize: 5, fontWeight: 700, color: '#999' }}>{card.stats.throughput}</span>
                    <span style={{ fontSize: 4, color: '#ffd740' }}>→</span>
                    <span style={{ fontSize: 6, fontWeight: 800, color: '#ffd740' }}>{card.stats.throughput}</span>
                  </div>
                ) : (
                  <span style={{ fontSize: 6, fontWeight: 800, color: '#ffd740' }}>{card.stats.throughput}</span>
                )}
              </div>
              <div className="flex items-baseline justify-center" style={{ width: '35%', gap: 1 }}>
                <span style={{ fontSize: 5, letterSpacing: 0.5, color: '#555', fontWeight: 600 }}>MC</span>
                <span style={{ fontSize: 6, fontWeight: 800, color: '#42a5f5' }}>{card.stats.maintenance_cost}</span>
              </div>
              <div className="flex items-baseline justify-center" style={{ width: '20%', gap: 1, borderLeft: '1px solid rgba(255,255,255,0.07)' }}>
                <span style={{ fontSize: 5, letterSpacing: 0.5, color: '#444', fontWeight: 600 }}>DT</span>
                <span style={{ fontSize: 6, fontWeight: 800, color: '#ffa726' }}>{card.stats.deploy_turn}</span>
              </div>
            </div>

            {/* Row 2: AV(50%) + SLA(30%) */}
            <div className="flex items-baseline" style={{ marginTop: 1 }}>
              <div className="flex items-baseline" style={{ width: '45%', gap: 1 }}>
                <span style={{ fontSize: 5, letterSpacing: 0.5, color: '#555', fontWeight: 600 }}>AV</span>
                <span style={{ fontSize: 6, fontWeight: 800, color: '#69f0ae' }}>{card.stats.availability}</span>
              </div>
              <div className="flex items-baseline justify-center" style={{ width: '35%', gap: 1 }}>
                <span style={{ fontSize: 5, letterSpacing: 0.5, color: '#555', fontWeight: 600 }}>SLA</span>
                <span style={{ fontSize: 6, fontWeight: 800, color: '#b388ff' }}>{card.stats.sla_penalty}</span>
              </div>
              <div style={{ width: '20%' }} />
            </div>
          </>
        ) : (
          <div style={{ fontSize: 7, color: '#333', fontStyle: 'italic', padding: '2px 0' }}>
            // no stats
          </div>
        )}
      </div>
    </div>
  )
}
