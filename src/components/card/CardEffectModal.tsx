/**
 * CardEffectModal.tsx
 * Overload Party — 効果詳細モーダル
 *
 * 使い方:
 *   <CardEffectModal card={selected} onClose={() => setSelected(null)} />
 */

import { useEffect } from 'react'
import type { Faction, CardEffect } from './CardSVG'

// ------------------------------------------------------------------ types ---

export interface CardForModal {
  id: string
  name: string
  faction: Faction
  label: string
  effects: CardEffect[]
  illustrator?: string
  flavor?: string
}

export interface CardEffectModalProps {
  card: CardForModal | null
  onClose: () => void
}

// --------------------------------------------------------------- theme map ---

interface ModalTheme {
  bg: string
  border: string
  nameColor: string
  idColor: string
  hrColor: string
  titleColor: string
  bodyColor: string
  footColor: string
  overlayBg: string
}

const MODAL_THEMES: Record<string, ModalTheme> = {
  SHE: {
    bg: '#FFFEF8', border: '#F97316',
    nameColor: '#1C1917', idColor: '#D97706',
    hrColor: '#FED7AA', titleColor: '#C04E00', bodyColor: '#44403C', footColor: '#92400E',
    overlayBg: 'rgba(0,0,0,0.48)',
  },
  Tenki: {
    bg: '#F0F9FF', border: '#2E8FC6',
    nameColor: '#0C1A24', idColor: '#0EA5E9',
    hrColor: '#BAE6FD', titleColor: '#0369A1', bodyColor: '#1E3A4F', footColor: '#075985',
    overlayBg: 'rgba(0,0,0,0.48)',
  },
  Sugar: {
    bg: '#F0FDF4', border: '#22C55E',
    nameColor: '#0A1A10', idColor: '#16A34A',
    hrColor: '#BBF7D0', titleColor: '#15803D', bodyColor: '#1A3A20', footColor: '#14532D',
    overlayBg: 'rgba(0,0,0,0.48)',
  },
  Tuners: {
    bg: '#FFF5F5', border: '#DC2626',
    nameColor: '#1A0505', idColor: '#DC2626',
    hrColor: '#FECACA', titleColor: '#B91C1C', bodyColor: '#3D1515', footColor: '#7F1D1D',
    overlayBg: 'rgba(0,0,0,0.48)',
  },
  Neutral: {
    bg: '#F8FAFC', border: '#94A3B8',
    nameColor: '#1C1917', idColor: '#64748B',
    hrColor: '#CBD5E1', titleColor: '#334155', bodyColor: '#44403C', footColor: '#64748B',
    overlayBg: 'rgba(0,0,0,0.48)',
  },
}

// ----------------------------------------------------------- component ---

export function CardEffectModal({ card, onClose }: CardEffectModalProps) {
  const isOpen = card !== null

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const th = (MODAL_THEMES[card.faction] ?? MODAL_THEMES['Neutral'])!

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: th.overlayBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 200,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: th.bg,
          border: `2px solid ${th.border}`,
          borderRadius: 12,
          width: 260,
          padding: '14px 16px',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        {/* close button */}
        <button
          onClick={onClose}
          style={{
            float: 'right',
            fontSize: 10,
            color: '#A8A29E',
            cursor: 'pointer',
            border: 'none',
            background: 'none',
            padding: 0,
            marginTop: 2,
          }}
        >
          {'\u2715'} CLOSE
        </button>

        {/* card name */}
        <div style={{ fontSize: 15, fontWeight: 700, color: th.nameColor, marginBottom: 2 }}>
          {card.name}
        </div>

        {/* card id */}
        <div style={{ fontSize: 9, color: th.idColor, marginBottom: 8 }}>
          {card.id}
        </div>

        <hr style={{ border: 'none', borderTop: `1px solid ${th.hrColor}`, margin: '8px 0', opacity: 0.35 }} />

        {/* effects */}
        <div>
          {card.effects.map((eff, i) => (
            eff.body === '\u2014'
              ? (
                <div key={i} style={{ fontSize: 11, color: '#A8A29E', fontStyle: 'italic', marginBottom: 6 }}>
                  {'— no effect —'}
                </div>
              )
              : (
                <div key={i} style={{ marginBottom: 10 }}>
                  {eff.title && (
                    <div style={{ fontSize: 11, fontWeight: 700, color: th.titleColor, marginBottom: 3 }}>
                      {eff.title}
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: th.bodyColor, lineHeight: 1.65 }}>
                    {eff.body}
                  </div>
                </div>
              )
          ))}
        </div>

        {/* footer: illustrator / flavor */}
        {(card.illustrator || card.flavor) && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 9,
              color: th.footColor,
              paddingTop: 7,
              marginTop: 4,
              borderTop: `1px solid ${th.hrColor}`,
              opacity: 0.6,
            }}
          >
            <span>{card.illustrator ? `Illust. ${card.illustrator}` : ''}</span>
            <span>{card.flavor ?? ''}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default CardEffectModal
