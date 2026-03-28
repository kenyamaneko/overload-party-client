import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FieldSlot } from '../FieldSlot'
import type { ResourceInstance, SupportInstance } from '@/types/game'

// Mock card data (includes attachment cards for attachment display tests)
const mockCards = [
  { card_id: 'TEST-0200', card_name: 'テストアタッチA', faction: 'SHE' },
  { card_id: 'TEST-0201', card_name: 'テストアタッチB', faction: 'Tenki' },
]

// Mock cardStore
vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: typeof mockCards }) => unknown) =>
    selector({ allCards: mockCards }),
}))

// Mock factions
vi.mock('@/lib/factions', () => ({
  getFactionDisplay: () => ({
    gradient: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
    border: 'rgba(100,116,139,0.4)',
    theme: {
      primary: '#9e9e9e', secondary: '#bdbdbd',
      bg: '#141414', border: '#2e2e2e',
      glow: 'rgba(158,158,158,0.08)', surface: '#111111',
      tint: 'rgba(158,158,158,0.04)',
    },
  }),
}))

// Mock constants
vi.mock('@kenyamaneko/overload-party-gamedata/constants', () => ({
  isResourceType: () => true,
}))

// Mock cardTypes (importOriginal to include isDataType)
vi.mock('@/lib/cardTypes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/cardTypes')>()
  return {
    ...actual,
    getCardTypeIcon: () => '🖥️',
    isDataType: () => false,
  }
})

function makeResource(instanceId: string, overrides?: Partial<ResourceInstance>): ResourceInstance {
  return {
    instanceId,
    cardId: 'TEST-0100',
    artNo: 0,
    rank: 'small',
    instanceFamily: '',
    currentAV: 500,
    maxAV: 500,
    currentTP: 200,
    maxTP: 200,
    currentYield: 0,
    maxYield: 0,
    damage: 0,
    attachments: [],
    temporaryEffects: [],
    monetizedAmount: 0,
    hasAttacked: false,
    effectUsedThisTurn: false,
    deployedOnTurn: 1,
    deployOrder: 1,
    faceDown: false,
    elasticBonus: 0,
    ...overrides,
  }
}

/** Find the main card element (z-index 3) inside ResourceSlot's wrapper div. */
function getResourceCard(container: HTMLElement): HTMLElement {
  return (container.querySelector('.overflow-hidden.flex.flex-col.cursor-pointer')
    ?? container.firstElementChild) as HTMLElement
}

function makeSupport(instanceId: string): SupportInstance {
  return {
    instanceId,
    cardId: 'TEST-0300',
    artNo: 0,
    faceDown: true,
    deployOrder: 1,
    effectUsedThisTurn: false,
  }
}

describe('FieldSlot', () => {
  describe('empty slot', () => {
    it('shows zone label', () => {
      render(<FieldSlot zone="frontend" index={0} />)
      expect(screen.getByText('F1')).toBeInTheDocument()
    })

    it('applies highlight styles when highlighted', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} highlight />)
      const button = container.querySelector('button')
      expect(button?.className).toContain('animate-')
    })
  })

  describe('resource card', () => {
    it('renders without placement animation when placed=false', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeFalsy()
    })

    it('renders card-place animation when placed=true', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} placed />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-place')
    })

    it('renders place-ring effect when placed=true', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} placed />,
      )
      const ring = container.querySelector('span[class*="rounded-full"][class*="border-2"]')
      expect(ring).toBeInTheDocument()
      expect((ring as HTMLElement).style.animation).toContain('place-ring')
    })

    it('renders particles when placed=true', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} placed />,
      )
      // PlaceParticles renders 8 span elements
      const particles = container.querySelectorAll('span[style*="particle-fly"]')
      expect(particles.length).toBe(8)
    })

    it('does not render ring or particles when placed=false', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const ring = container.querySelector('span[class*="rounded-full"][class*="border-2"]')
      expect(ring).toBeNull()
      const particles = container.querySelectorAll('span[style*="particle-fly"]')
      expect(particles.length).toBe(0)
    })
  })

  describe('face-down resource card', () => {
    it('renders CardBack instead of FieldCard when faceDown=true', () => {
      const res = makeResource('res-fd', { faceDown: true })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      // Should not have the normal resource card structure
      const normalCard = container.querySelector('.overflow-hidden.flex.flex-col.cursor-pointer')
      expect(normalCard).toBeNull()
      // Should have CardBack (circuit board themed div)
      expect(container.querySelector('[data-testid="card-back"]') ?? container.firstElementChild).toBeInTheDocument()
    })

    it('renders placement animation when faceDown=true and placed=true', () => {
      const res = makeResource('res-fd', { faceDown: true })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} placed />,
      )
      const card = container.firstElementChild as HTMLElement
      expect(card.style.animation).toContain('card-place')
    })

    it('rotates face-down opponent card 180 degrees', () => {
      const res = makeResource('res-fd', { faceDown: true })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent />,
      )
      const card = container.firstElementChild as HTMLElement
      expect(card.style.transform).toBe('rotate(180deg)')
    })

    it('uses card-place-opponent animation for opponent face-down card', () => {
      const res = makeResource('res-fd', { faceDown: true })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent placed />,
      )
      const card = container.firstElementChild as HTMLElement
      expect(card.style.animation).toContain('card-place-opponent')
    })

    it('renders particles when face-down and placed=true', () => {
      const res = makeResource('res-fd', { faceDown: true })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} placed />,
      )
      const particles = container.querySelectorAll('span[style*="particle-fly"]')
      expect(particles.length).toBe(8)
    })

    it('does not render particles when face-down and placed=false', () => {
      const res = makeResource('res-fd', { faceDown: true })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const particles = container.querySelectorAll('span[style*="particle-fly"]')
      expect(particles.length).toBe(0)
    })
  })

  describe('support card', () => {
    it('renders card-place animation when placed=true', () => {
      const sup = makeSupport('sup-1')
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} placed />,
      )
      const card = container.firstElementChild as HTMLElement
      expect(card.style.animation).toContain('card-place')
    })

    it('renders particles when placed=true', () => {
      const sup = makeSupport('sup-1')
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} placed />,
      )
      const particles = container.querySelectorAll('span[style*="particle-fly"]')
      expect(particles.length).toBe(8)
    })

    it('does not render particles when placed=false', () => {
      const sup = makeSupport('sup-1')
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} />,
      )
      const particles = container.querySelectorAll('span[style*="particle-fly"]')
      expect(particles.length).toBe(0)
    })
  })

  describe('opponent card', () => {
    it('shows opponent overlay tint for resources', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent />,
      )
      const overlay = container.querySelector('div[class*="bg-red-900"]')
      expect(overlay).toBeInTheDocument()
    })

    it('rotates opponent resource cards 180 degrees', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent />,
      )
      const card = getResourceCard(container)
      expect(card.style.transform).toBe('rotate(180deg)')
    })

    it('rotates opponent support cards 180 degrees', () => {
      const sup = makeSupport('sup-1')
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isOpponent />,
      )
      const card = container.firstElementChild as HTMLElement
      expect(card.style.transform).toBe('rotate(180deg)')
    })

    it('does not rotate player cards', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.transform).toBeFalsy()
    })

    it('uses card-place-opponent animation when placed=true', () => {
      const res = makeResource('opp-res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent placed />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-place-opponent')
    })

    it('uses card-place (not opponent) animation for player cards', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} placed />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-place')
      expect(card.style.animation).not.toContain('card-place-opponent')
    })

    it('renders placement effects for opponent cards when placed=true', () => {
      const res = makeResource('opp-res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent placed />,
      )
      const particles = container.querySelectorAll('span[style*="particle-fly"]')
      expect(particles.length).toBe(8)
    })
  })

  describe('battle state animations', () => {
    it('renders card-hit animation when hit=true', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} hit />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-hit')
      expect(card.style.filter).toContain('brightness(2)')
    })

    it('renders card-hit-opponent animation for opponent when hit=true', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent hit />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-hit-opponent')
    })

    it('renders card-die animation when dying=true', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} dying />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-die')
    })

    it('renders card-die-opponent animation for opponent when dying=true', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent dying />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-die-opponent')
    })

    it('prioritizes dying over hit over placed', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} dying hit placed />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-die')
      expect(card.style.animation).not.toContain('card-hit')
      expect(card.style.animation).not.toContain('card-place')
    })

    it('prioritizes hit over placed', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} hit placed />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toContain('card-hit')
      expect(card.style.animation).not.toContain('card-place')
    })

    it('shows attack-ready glow when canAttack=true', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} canAttack />,
      )
      const glow = container.querySelector('div[class*="attack-ready"]')
      expect(glow).toBeInTheDocument()
    })

    it('does not show attack-ready glow when canAttack=false', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const glow = container.querySelector('div[class*="attack-ready"]')
      expect(glow).toBeNull()
    })
  })

  describe('flipping animation', () => {
    it('renders 3D flip container for support card when flipping=true', () => {
      const sup = makeSupport('sup-1')
      // faceDown = false to see the flip animation
      sup.faceDown = false
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} flipping />,
      )
      // Should have a perspective container
      const perspectiveDiv = container.querySelector('div[style*="perspective"]')
      expect(perspectiveDiv).toBeInTheDocument()
    })

    it('renders card-flip-back and card-flip-front animations when flipping', () => {
      const sup = makeSupport('sup-1')
      sup.faceDown = false
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} flipping />,
      )
      const flipBack = container.querySelector('div[style*="card-flip-back"]')
      const flipFront = container.querySelector('div[style*="card-flip-front"]')
      expect(flipBack).toBeInTheDocument()
      expect(flipFront).toBeInTheDocument()
    })

    it('does not render flip animation when flipping=false', () => {
      const sup = makeSupport('sup-1')
      sup.faceDown = false
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} />,
      )
      const perspectiveDiv = container.querySelector('div[style*="perspective"]')
      expect(perspectiveDiv).toBeNull()
    })
  })

  describe('slot click callback', () => {
    it('calls onSlotClick when empty slot is clicked', () => {
      const onClick = vi.fn()
      render(<FieldSlot zone="frontend" index={1} onSlotClick={onClick} />)
      screen.getByText('F2').click()
      expect(onClick).toHaveBeenCalledWith('frontend', 1)
    })

    it('shows correct zone labels', () => {
      const { unmount: u1 } = render(<FieldSlot zone="frontend" index={0} />)
      expect(screen.getByText('F1')).toBeInTheDocument()
      u1()

      const { unmount: u2 } = render(<FieldSlot zone="backend" index={0} />)
      expect(screen.getByText('B1')).toBeInTheDocument()
      u2()

      render(<FieldSlot zone="support" index={0} />)
      expect(screen.getByText('S1')).toBeInTheDocument()
    })
  })

  describe('attachment display', () => {
    it('does not show badge when no attachments', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(container.querySelector('[data-testid="attach-badge"]')).toBeNull()
    })

    it('shows blue badge with count 1 when one attachment', () => {
      const res = makeResource('res-1')
      res.attachments = [{ instanceId: 'att-1', cardId: 'TEST-0200', artNo: 0 }]
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const badge = container.querySelector('[data-testid="attach-badge"]') as HTMLElement
      expect(badge).toBeInTheDocument()
      expect(badge.textContent).toBe('1/2')
      // Blue color for partial (< MAX_ATTACHMENTS)
      expect(badge.style.color).toBe('rgb(100, 181, 246)')
    })

    it('shows orange badge with count 2 when fully attached', () => {
      const res = makeResource('res-1')
      res.attachments = [
        { instanceId: 'att-1', cardId: 'TEST-0200', artNo: 0 },
        { instanceId: 'att-2', cardId: 'TEST-0201', artNo: 0 },
      ]
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const badge = container.querySelector('[data-testid="attach-badge"]') as HTMLElement
      expect(badge).toBeInTheDocument()
      expect(badge.textContent).toBe('2/2')
      // Orange color when at max
      expect(badge.style.color).toBe('rgb(255, 145, 0)')
    })

    it('renders peek label with card name for attached card', () => {
      const res = makeResource('res-1')
      res.attachments = [{ instanceId: 'att-1', cardId: 'TEST-0200', artNo: 0 }]
      render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(screen.getByText('テストアタッチA')).toBeInTheDocument()
    })

    it('renders 📎 icon for attached card', () => {
      const res = makeResource('res-1')
      res.attachments = [{ instanceId: 'att-1', cardId: 'TEST-0200', artNo: 0 }]
      render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(screen.getByText('📎')).toBeInTheDocument()
    })

    it('renders dashed ghost slots for empty attachment positions', () => {
      const res = makeResource('res-1')
      // 0 attachments → both slots are dashed ghosts
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const ghostSlots = container.querySelectorAll('div[style*="dashed"]')
      expect(ghostSlots.length).toBe(2)
    })

    it('renders one filled slot and one ghost slot with 1 attachment', () => {
      const res = makeResource('res-1')
      res.attachments = [{ instanceId: 'att-1', cardId: 'TEST-0200', artNo: 0 }]
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      // The filled slot has a faction-colored border (not dashed)
      // The empty slot has a dashed border
      const ghostSlots = container.querySelectorAll('div[style*="dashed"]')
      expect(ghostSlots.length).toBe(1)
    })

    it('adds bottom padding when attachments exist', () => {
      const res = makeResource('res-1')
      res.attachments = [{ instanceId: 'att-1', cardId: 'TEST-0200', artNo: 0 }]
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const outerDiv = container.firstElementChild as HTMLElement
      expect(outerDiv.style.paddingBottom).toBeTruthy()
    })

    it('does not add bottom padding when no attachments', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const outerDiv = container.firstElementChild as HTMLElement
      expect(outerDiv.style.paddingBottom).toBeFalsy()
    })
  })
})
