import { useEffect, useRef, useState } from 'react'

interface BattleStartBannerProps {
  myName: string
  myLevel: number
  opponentName: string
  opponentLevel: number | null
  matchLabel: string
  onDone?: () => void
}

/**
 * Full-screen "VS" banner shown once when a battle begins.
 * Players slide in from each side, VS scales in from center.
 * Auto-dismisses after 3.4 seconds.
 */
export function BattleStartBanner({
  myName,
  myLevel,
  opponentName,
  opponentLevel,
  matchLabel,
  onDone,
}: BattleStartBannerProps) {
  const [visible, setVisible] = useState(true)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      onDoneRef.current?.()
    }, 3400)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-none"
      style={{ animation: 'bs-overlay 3.2s ease forwards' }}
    >
      {/* Dark backdrop */}
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.6)' }} />

      {/* Center band */}
      <div
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 overflow-hidden"
        style={{ height: 140 }}
      >
        {/* Band background */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg,
              transparent 0%,
              rgba(20,22,36,0.9) 10%,
              rgba(20,22,36,0.95) 50%,
              rgba(20,22,36,0.9) 90%,
              transparent 100%
            )`,
          }}
        />

        {/* Top border line */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)' }}
        />
        {/* Bottom border line */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)' }}
        />

        {/* Sweep light */}
        <div
          className="absolute top-0 bottom-0 opacity-0"
          style={{
            width: 150,
            transform: 'skewX(-20deg)',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
            animation: 'bs-sweep 3.2s ease forwards',
          }}
        />

        {/* Content */}
        <div className="absolute inset-0 flex items-center justify-center z-[3]">
          {/* Left player (me) */}
          <div
            className="flex items-center opacity-0"
            style={{ gap: 14, animation: 'bs-slide-left 3.2s cubic-bezier(0.4,0,0.2,1) forwards' }}
          >
            <div
              className="flex items-center justify-center flex-shrink-0"
              style={{
                width: 52,
                height: 52,
                borderRadius: 10,
                fontSize: 26,
                background: 'linear-gradient(135deg, rgba(100,181,246,0.15), rgba(100,181,246,0.05))',
                border: '1px solid rgba(100,181,246,0.25)',
                boxShadow: '0 0 20px rgba(100,181,246,0.1)',
              }}
            >
              👤
            </div>
            <div className="flex flex-col" style={{ gap: 3 }}>
              <span
                className="font-black"
                style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: 15, color: '#fff' }}
              >
                {myName}
              </span>
              <span
                className="inline-block font-bold"
                style={{
                  fontSize: 8,
                  letterSpacing: 1,
                  padding: '1px 8px',
                  borderRadius: 3,
                  color: '#64b5f6',
                  background: 'rgba(100,181,246,0.1)',
                  border: '1px solid rgba(100,181,246,0.15)',
                }}
              >
                Lv.{myLevel}
              </span>
            </div>
          </div>

          {/* VS */}
          <div
            className="flex flex-col items-center opacity-0"
            style={{ gap: 2, margin: '0 28px', animation: 'bs-vs-in 3.2s ease forwards' }}
          >
            <div
              style={{
                width: 40,
                height: 1,
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              }}
            />
            <span
              className="font-extrabold"
              style={{
                fontSize: 28,
                letterSpacing: 4,
                color: '#fff',
                textShadow: '0 0 30px rgba(255,255,255,0.2)',
              }}
            >
              VS
            </span>
            <div
              style={{
                width: 40,
                height: 1,
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              }}
            />
          </div>

          {/* Right player (opponent) */}
          <div
            className="flex items-center opacity-0"
            style={{ gap: 14, animation: 'bs-slide-right 3.2s cubic-bezier(0.4,0,0.2,1) forwards' }}
          >
            <div className="flex flex-col items-end" style={{ gap: 3 }}>
              <span
                className="font-black"
                style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: 15, color: '#fff' }}
              >
                {opponentName}
              </span>
              {opponentLevel != null && (
                <span
                  className="inline-block font-bold"
                  style={{
                    fontSize: 8,
                    letterSpacing: 1,
                    padding: '1px 8px',
                    borderRadius: 3,
                    color: '#ef5350',
                    background: 'rgba(239,83,80,0.08)',
                    border: '1px solid rgba(239,83,80,0.12)',
                  }}
                >
                  Lv.{opponentLevel}
                </span>
              )}
            </div>
            <div
              className="flex items-center justify-center flex-shrink-0"
              style={{
                width: 52,
                height: 52,
                borderRadius: 10,
                fontSize: 26,
                background: 'linear-gradient(135deg, rgba(239,83,80,0.15), rgba(239,83,80,0.05))',
                border: '1px solid rgba(239,83,80,0.2)',
                boxShadow: '0 0 20px rgba(239,83,80,0.08)',
              }}
            >
              👤
            </div>
          </div>
        </div>

        {/* Match info tag */}
        <div
          className="absolute left-1/2 opacity-0"
          style={{
            bottom: -28,
            transform: 'translateX(-50%)',
            animation: 'bs-info-in 3.2s ease forwards',
          }}
        >
          <span style={{ fontSize: 8, letterSpacing: 2, color: '#4a4a5a' }}>
            {matchLabel}
          </span>
        </div>
      </div>
    </div>
  )
}
