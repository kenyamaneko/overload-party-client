import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface TurnBannerProps {
  isMyTurn: boolean
  turnNumber: number
}

/**
 * Full-screen overlay banner shown when the turn changes.
 * Blue accent for player's turn, red for opponent's turn.
 * Auto-dismisses after 2 seconds.
 */
/** バナー表示時間 (ms) — 親側で `key` 切替によりインスタンスを再生成して再表示する */
const BANNER_DURATION_MS = 2100

export function TurnBanner({ isMyTurn, turnNumber }: TurnBannerProps) {
  const { t } = useTranslation('battle')
  const [isVisible, setIsVisible] = useState(true)

  // 親側で turn ごとに `key` を切り替え新規マウントするため、
  // isVisible は初期値 true で開始し timeout のみで非表示に切り替える。
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), BANNER_DURATION_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!isVisible) return null

  const accentRgb = isMyTurn ? '100,180,255' : '239,83,80'

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-none"
      style={{ animation: 'tb-overlay 2s ease forwards' }}
    >
      {/* Dim background */}
      <div className="absolute inset-0 bg-black/50" />

      {/* Banner strip */}
      <div
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex items-center justify-center overflow-hidden"
        style={{
          height: 80,
          background: `linear-gradient(90deg, transparent 0%, rgba(${accentRgb},0.06) 20%, rgba(${accentRgb},0.1) 50%, rgba(${accentRgb},0.06) 80%, transparent 100%)`,
        }}
      >
        {/* Top/bottom border lines */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, rgba(${accentRgb},0.3), transparent)` }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, rgba(${accentRgb},0.3), transparent)` }}
        />

        {/* Corner brackets */}
        {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => (
          <Corner key={pos} position={pos} rgb={accentRgb} />
        ))}

        {/* Sweep light */}
        <div
          className="absolute top-0 bottom-0 w-[120px] opacity-0"
          style={{
            transform: 'skewX(-20deg)',
            background: `linear-gradient(90deg, transparent, rgba(${accentRgb},0.15), transparent)`,
            animation: 'tb-sweep 2s ease forwards',
          }}
        />

        {/* Text content */}
        <div
          className="relative z-10 flex flex-col items-center gap-1.5 opacity-0"
          style={{ animation: 'tb-text 2s ease forwards' }}
        >
          <span
            className="text-[9px] font-semibold tracking-[4px]"
            style={{ color: `rgba(${accentRgb},0.5)` }}
          >
            {isMyTurn ? t('turnBanner.yourLabel') : t('turnBanner.opponentLabel')}
          </span>
          <span
            className="text-2xl font-black tracking-[6px]"
            style={{
              fontFamily: "'Noto Sans JP', sans-serif",
              color: isMyTurn ? '#fff' : `rgba(${accentRgb},0.9)`,
              textShadow: `0 0 30px rgba(${accentRgb},0.4), 0 0 60px rgba(${accentRgb},0.15)`,
            }}
          >
            {isMyTurn ? t('turnBanner.yourTurn') : t('turnBanner.opponentTurn')}
          </span>
          <span
            className="text-[10px] font-semibold tracking-[2px]"
            style={{ color: `rgba(${accentRgb},0.4)` }}
          >
            {t('turnBanner.turn', { turn: String(turnNumber).padStart(2, '0') })}
          </span>
        </div>
      </div>
    </div>
  )
}

function Corner({ position, rgb }: { position: 'tl' | 'tr' | 'bl' | 'br'; rgb: string }) {
  const color = `rgba(${rgb},0.3)`
  const isTop = position.startsWith('t')
  const isLeft = position.endsWith('l')

  return (
    <div
      className="absolute w-3 h-3 z-10 opacity-0"
      style={{
        [isTop ? 'top' : 'bottom']: 0,
        [isLeft ? 'left' : 'right']: 20,
        animation: 'tb-corner 2s ease forwards',
      }}
    >
      {/* Horizontal bar */}
      <div
        className="absolute h-px w-3"
        style={{
          [isTop ? 'top' : 'bottom']: 0,
          [isLeft ? 'left' : 'right']: 0,
          background: color,
        }}
      />
      {/* Vertical bar */}
      <div
        className="absolute w-px h-3"
        style={{
          [isTop ? 'top' : 'bottom']: 0,
          [isLeft ? 'left' : 'right']: 0,
          background: color,
        }}
      />
    </div>
  )
}
