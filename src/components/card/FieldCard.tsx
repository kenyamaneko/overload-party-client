import type { DeployedResource } from '@/types/game'
import type { CardDefinition } from '@/types/card'
import type { FactionTheme } from '@/lib/factions'
import { isDataType } from '@/lib/cardTypes'
import { getCardImageUrl } from '@/lib/assets/cardImage'
import { FactionStripe } from './FactionStripe'
import { mixHexColor } from './colorUtils'

interface FieldCardProps {
  cardDef?: CardDefinition
  resource: DeployedResource
  faction: string
  theme: FactionTheme
}

const TP_MAX = 1600

export function FieldCard({ cardDef, resource, faction, theme }: FieldCardProps) {
  const isDB = isDataType(cardDef?.card_type ?? '')
  const primaryValue = isDB ? (resource.currentYield ?? 0) : (resource.currentTP ?? 0)
  const primaryPct = Math.min((primaryValue / TP_MAX) * 100, 100)
  const avPct = resource.maxAV > 0 ? (resource.currentAV / resource.maxAV) * 100 : 0
  const titlebarBg = mixHexColor(theme.primary, theme.surface, 0.08)

  return (
    <div className="w-full h-full overflow-hidden flex flex-col">
      {/* Titlebar — 5% */}
      <div
        className="flex items-center justify-between"
        style={{
          padding: '0 calc(var(--gw) * 0.012)',
          height: '5%',
          minHeight: 0,
          background: titlebarBg,
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <div className="flex" style={{ gap: 'calc(var(--gw) * 0.004)' }}>
          <span style={{ width: 'calc(var(--gw) * 0.008)', height: 'calc(var(--gw) * 0.008)', borderRadius: '50%', background: '#ff5f57', display: 'block' }} />
          <span style={{ width: 'calc(var(--gw) * 0.008)', height: 'calc(var(--gw) * 0.008)', borderRadius: '50%', background: '#ffbd2e', display: 'block' }} />
          <span style={{ width: 'calc(var(--gw) * 0.008)', height: 'calc(var(--gw) * 0.008)', borderRadius: '50%', background: '#28c840', display: 'block' }} />
        </div>
        <span className="font-mono" style={{ fontSize: 'calc(var(--gw) * 0.012)', color: theme.secondary, opacity: 0.5 }}>
          #{resource.cardID}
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
          src={getCardImageUrl(resource.cardID, resource.artNo)}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
          draggable={false}
        />
      </div>

      {/* Stripe — 1% */}
      <FactionStripe faction={faction} theme={theme} height={1} />

      {/* Name — 12% */}
      <div
        className="flex flex-col items-center justify-center"
        style={{ height: '12%', minHeight: 0, padding: '0 calc(var(--gw) * 0.01)' }}
      >
        <div
          className="font-bold text-white text-center truncate w-full"
          style={{
            fontFamily: "'Noto Sans JP', sans-serif",
            fontSize: 'calc(var(--gw) * 0.016)',
          }}
        >
          {cardDef?.card_name ?? `#${resource.cardID}`}
        </div>
        {cardDef?.resource_label && (
          <div
            className="text-center truncate w-full"
            style={{ fontSize: 'calc(var(--gw) * 0.011)', color: '#999' }}
          >
            {cardDef.resource_label}
          </div>
        )}
      </div>

      {/* Gauge area — 32% */}
      <div
        className="flex flex-col justify-center"
        style={{ height: '32%', minHeight: 0, padding: '0 calc(var(--gw) * 0.01) calc(var(--gw) * 0.005)' }}
      >
        {/* TP or YD gauge */}
        <div className="flex items-center" style={{ gap: 'calc(var(--gw) * 0.006)', marginBottom: 'calc(var(--gw) * 0.003)' }}>
          <span style={{ fontSize: 'calc(var(--gw) * 0.01)', letterSpacing: 1, color: '#b8960a', fontWeight: 600, width: 'calc(var(--gw) * 0.025)', textAlign: 'right' }}>{isDB ? 'YD' : 'TP'}</span>
          <div style={{ flex: 1, height: 'calc(var(--gw) * 0.006)', background: 'rgba(255,255,255,0.05)', borderRadius: 1, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${primaryPct}%`, background: 'linear-gradient(90deg, #f57f17, #ffd740)', borderRadius: 1 }} />
          </div>
          <span style={{ fontSize: 'calc(var(--gw) * 0.012)', fontWeight: 800, color: '#ffd740', width: 'calc(var(--gw) * 0.04)', textAlign: 'left' }}>{primaryValue}</span>
        </div>

        {/* AV gauge */}
        <div className="flex items-center" style={{ gap: 'calc(var(--gw) * 0.006)' }}>
          <span style={{ fontSize: 'calc(var(--gw) * 0.01)', letterSpacing: 1, color: '#2e7d32', fontWeight: 600, width: 'calc(var(--gw) * 0.025)', textAlign: 'right' }}>AV</span>
          <div style={{ flex: 1, height: 'calc(var(--gw) * 0.006)', background: 'rgba(255,255,255,0.05)', borderRadius: 1, overflow: 'hidden' }}>
            <div
              className="transition-all"
              style={{ height: '100%', width: `${avPct}%`, background: 'linear-gradient(90deg, #2e7d32, #69f0ae)', borderRadius: 1 }}
            />
          </div>
          <span style={{ fontSize: 'calc(var(--gw) * 0.012)', fontWeight: 800, color: '#69f0ae', width: 'calc(var(--gw) * 0.04)', textAlign: 'left' }}>{resource.currentAV}</span>
        </div>
      </div>
    </div>
  )
}
