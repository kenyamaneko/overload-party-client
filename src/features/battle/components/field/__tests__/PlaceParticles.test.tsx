import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { PlaceParticles } from '../PlaceParticles'

describe('配置パーティクルの描画', () => {
  it('パーティクルを 8 個描画する', () => {
    const { container } = render(
      <div style={{ position: 'relative' }}>
        <PlaceParticles />
      </div>,
    )

    const particles = container.querySelectorAll('span')
    expect(particles).toHaveLength(8)
  })

  it('各パーティクルに飛散アニメーションが適用される', () => {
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

  it('各パーティクルに飛散方向が px 単位で設定される', () => {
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
