import { useEffect, useMemo } from 'react'

interface DestroyEffectProps {
  color: string
  onDone: () => void
}

/**
 * Explosion effect: central flash + shockwave rings + debris particles.
 * Auto-removes after 1200ms.
 */
export function DestroyEffect({ color, onDone }: DestroyEffectProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 400)
    return () => clearTimeout(t)
  }, [onDone])

  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        const angle =
          (Math.PI * 2 / 20) * i + (Math.random() - 0.5) * 0.5
        const dist = 50 + Math.random() * 80
        const size = 3 + Math.random() * 8
        return {
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist,
          size,
          delay: Math.random() * 0.1,
          rotation: Math.random() * 360,
          isWhite: i % 3 === 0,
          isRound: i % 2 !== 0,
        }
      }),
    [],
  )

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="relative" style={{ width: 0, height: 0 }}>
        {/* Central flash */}
        <div
          className="absolute rounded-full"
          style={{
            width: 120,
            height: 120,
            left: -60,
            top: -60,
            background: `radial-gradient(circle, rgba(255,255,255,0.95) 0%, ${color} 30%, transparent 70%)`,
            animation: 'destroy-flash 0.18s ease-out forwards',
          }}
        />

        {/* Shockwave ring 1 */}
        <div
          className="absolute rounded-full"
          style={{
            width: 40,
            height: 40,
            left: -20,
            top: -20,
            border: `3px solid ${color}`,
            animation: 'shockwave 0.25s ease-out forwards',
            opacity: 0.8,
          }}
        />

        {/* Shockwave ring 2 (delayed) */}
        <div
          className="absolute rounded-full"
          style={{
            width: 40,
            height: 40,
            left: -20,
            top: -20,
            border: '2px solid rgba(255,255,255,0.6)',
            animation: 'shockwave 0.25s ease-out 0.03s forwards',
            opacity: 0,
          }}
        />

        {/* Debris particles */}
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              width: p.size,
              height: p.size,
              left: -p.size / 2,
              top: -p.size / 2,
              background: p.isWhite ? '#fff' : color,
              borderRadius: p.isRound ? '50%' : 2,
              boxShadow: `0 0 ${p.size * 2}px ${color}`,
              animation: `debris-fly 0.3s ease-out ${p.delay * 0.33}s forwards`,
              opacity: 0,
              '--tx': `${p.tx}px`,
              '--ty': `${p.ty}px`,
              '--rot': `${p.rotation}deg`,
            } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  )
}
