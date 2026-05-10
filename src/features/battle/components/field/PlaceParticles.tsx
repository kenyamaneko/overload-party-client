import { useState } from 'react'

const PARTICLE_COUNT = 8
const PARTICLE_BASE_DIST = 30
const PARTICLE_DIST_RANGE = 20

interface PlaceParticle {
  key: number
  px: number
  py: number
}

/** マウント時に 1 度だけ乱数を評価してパーティクル位置を生成する */
function generateParticles(): PlaceParticle[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const angle = (Math.PI * 2 / PARTICLE_COUNT) * i
    const dist = PARTICLE_BASE_DIST + Math.random() * PARTICLE_DIST_RANGE
    return {
      key: i,
      px: Math.cos(angle) * dist,
      py: Math.sin(angle) * dist,
    }
  })
}

/**
 * Renders a burst of particles radiating outward from center.
 * Each particle flies to a random direction using CSS custom properties.
 */
export function PlaceParticles() {
  // useState の初期化関数はマウント時に 1 度だけ実行されるため、
  // Math.random を render に持ち込まずパーティクル位置を確定できる。
  const [particles] = useState<PlaceParticle[]>(generateParticles)

  return (
    <>
      {particles.map((p) => (
        <span
          key={p.key}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: 4,
            height: 4,
            background: 'rgba(0, 200, 255, 0.8)',
            left: '50%',
            top: '50%',
            marginLeft: -2,
            marginTop: -2,
            '--px': `${p.px}px`,
            '--py': `${p.py}px`,
            animation: 'particle-fly 0.6s ease-out forwards',
          } as React.CSSProperties}
        />
      ))}
    </>
  )
}
