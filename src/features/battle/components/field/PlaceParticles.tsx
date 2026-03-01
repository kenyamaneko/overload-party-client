import { useMemo } from 'react'

const PARTICLE_COUNT = 8

/**
 * Renders a burst of particles radiating outward from center.
 * Each particle flies to a random direction using CSS custom properties.
 */
export function PlaceParticles() {
  const particles = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const angle = (Math.PI * 2 / PARTICLE_COUNT) * i
      const dist = 30 + Math.random() * 20
      return {
        key: i,
        px: Math.cos(angle) * dist,
        py: Math.sin(angle) * dist,
      }
    })
  }, [])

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
