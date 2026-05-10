import { useEffect, useState } from 'react'

interface DestroyEffectProps {
  color: string
  onDone: () => void
}

const PARTICLE_COUNT = 20
const PARTICLE_BASE_DIST = 50
const PARTICLE_DIST_RANGE = 80
const PARTICLE_BASE_SIZE = 3
const PARTICLE_SIZE_RANGE = 8
const PARTICLE_ANGLE_JITTER = 0.5
const PARTICLE_DELAY_MAX = 0.1
const PARTICLE_ROTATION_MAX = 360
const WHITE_EVERY = 3
const ROUND_EVERY = 2

interface DebrisParticle {
  tx: number
  ty: number
  size: number
  delay: number
  rotation: number
  isWhite: boolean
  isRound: boolean
}

/** 爆発時のデブリパーティクルを乱数を一度だけ評価して生成する */
function generateParticles(): DebrisParticle[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const angle =
      (Math.PI * 2 / PARTICLE_COUNT) * i + (Math.random() - 0.5) * PARTICLE_ANGLE_JITTER
    const dist = PARTICLE_BASE_DIST + Math.random() * PARTICLE_DIST_RANGE
    const size = PARTICLE_BASE_SIZE + Math.random() * PARTICLE_SIZE_RANGE
    return {
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist,
      size,
      delay: Math.random() * PARTICLE_DELAY_MAX,
      rotation: Math.random() * PARTICLE_ROTATION_MAX,
      isWhite: i % WHITE_EVERY === 0,
      isRound: i % ROUND_EVERY !== 0,
    }
  })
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

  // useState の初期化関数はマウント時に 1 度だけ実行されるため、
  // Math.random を render に持ち込まずパーティクル位置を確定できる。
  const [particles] = useState<DebrisParticle[]>(generateParticles)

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
