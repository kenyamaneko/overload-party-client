import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { PlaceParticles } from '../PlaceParticles'

describe('PlaceParticles', () => {
  it('renders 8 particle elements', () => {
    const { container } = render(
      <div style={{ position: 'relative' }}>
        <PlaceParticles />
      </div>,
    )

    const particles = container.querySelectorAll('span')
    expect(particles).toHaveLength(8)
  })

  it('each particle has particle-fly animation', () => {
    const { container } = render(
      <div style={{ position: 'relative' }}>
        <PlaceParticles />
      </div>,
    )

    const particles = container.querySelectorAll('span')
    particles.forEach((p) => {
      expect(p.style.animation).toContain('particle-fly')
    })
  })

  it('each particle has CSS custom properties for direction', () => {
    const { container } = render(
      <div style={{ position: 'relative' }}>
        <PlaceParticles />
      </div>,
    )

    const particles = container.querySelectorAll('span')
    particles.forEach((p) => {
      expect(p.style.getPropertyValue('--px')).toMatch(/px$/)
      expect(p.style.getPropertyValue('--py')).toMatch(/px$/)
    })
  })
})
