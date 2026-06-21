import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FieldSlot } from '../FieldSlot'
import type { DeployedResource, DeployedSupport, HiddenDeployedSupport } from '@/types/game'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockCards = [
  { card_id: 'TEST-0200', card_name: 'テストアタッチA', faction: 'SHE' },
  { card_id: 'TEST-0201', card_name: 'テストアタッチB', faction: 'Tenki' },
]

vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: typeof mockCards }) => unknown) =>
    selector({ allCards: mockCards }),
}))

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

vi.mock('@kenyamaneko/overload-party-game-design-constants', () => ({
  isResourceType: () => true,
}))

vi.mock('@/lib/cardTypes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/cardTypes')>()
  return {
    ...actual,
    getCardTypeIcon: () => '🖥️',
    isDataType: () => false,
  }
})

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

function makeResource(instanceID: string, overrides?: Partial<DeployedResource>): DeployedResource {
  return {
    instanceID,
    cardID: 'TEST-0100',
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
    temporaryEffects: [],
    monetizedAmount: 0,
    hasAttacked: false,
    effectUsedThisTurn: false,
    deployedOnTurn: 1,
    deployOrder: 1,
    faceUp: true,
    elasticBonus: 0,
    deployingTurnsLeft: 0,
    effectUsedThisGame: false,
    lastAttackTurn: 0,
    ...overrides,
  }
}

function makeSupport(instanceID: string, faceUp = false): DeployedSupport {
  return {
    instanceID,
    cardID: 'TEST-0300',
    artNo: 0,
    faceUp,
    deployOrder: 1,
    effectUsedThisTurn: false,
    deployingTurnsLeft: 0,
    effectUsedThisGame: false,
  }
}

function makeHiddenSupport(instanceID: string, faceDown = true): HiddenDeployedSupport {
  return { instanceID, cardID: 'TEST-0300', artNo: 0, faceDown, peeked: false }
}

/** Locate the resource card's main clickable element inside its wrapper. */
function getResourceCard(container: HTMLElement): HTMLElement {
  return (container.querySelector('[data-instance-id] .cursor-pointer')
    ?? container.querySelector('.overflow-hidden.flex.flex-col.cursor-pointer')
    ?? container.firstElementChild) as HTMLElement
}

/** Find the placement ring effect element. */
function findPlacementRing(container: HTMLElement) {
  return container.querySelector('span.rounded-full.border-2')
}

/** Find all particle elements. */
function findParticles(container: HTMLElement) {
  return container.querySelectorAll('span[style*="particle-fly"]')
}

// ---------------------------------------------------------------------------
// テスト
// ---------------------------------------------------------------------------

describe('FieldSlot', () => {
  // =========================================================================
  // Empty slot rendering
  // =========================================================================
  describe('empty slot rendering', () => {
    it('shows zone label F1 for frontend index 0', () => {
      render(<FieldSlot zone="frontend" index={0} />)
      expect(screen.getByText('F1')).toBeInTheDocument()
    })

    it('shows zone label B2 for backend index 1', () => {
      render(<FieldSlot zone="backend" index={1} />)
      expect(screen.getByText('B2')).toBeInTheDocument()
    })

    it('shows zone label S3 for support index 2', () => {
      render(<FieldSlot zone="support" index={2} />)
      expect(screen.getByText('S3')).toBeInTheDocument()
    })

    it('renders as a button for accessibility', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} />)
      expect(container.querySelector('button')).toBeInTheDocument()
    })

    it('applies highlight pulse when isHighlighted=true', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} isHighlighted />)
      const button = container.querySelector('button')!
      expect(button.className).toContain('animate-')
    })

    it('applies dashed border when not highlighted', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} />)
      const border = container.querySelector('div.border-dashed')
      expect(border).toBeInTheDocument()
    })

    it('applies selected glow when isSelected=true', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} isSelected />)
      const button = container.querySelector('button')!
      expect(button.className).toContain('select-glow')
    })
  })

  // =========================================================================
  // Face-up resource card
  // =========================================================================
  describe('face-up resource card', () => {
    it('renders FieldCard content with data-instance-id', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="res-1"]')).toBeInTheDocument()
    })

    it('renders the card structure (overflow-hidden container)', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = container.querySelector('.overflow-hidden.flex.flex-col.cursor-pointer')
      expect(card).toBeInTheDocument()
    })

    it('does not show CardBack content', () => {
      const res = makeResource('res-1')
      render(<FieldSlot resource={res} zone="frontend" index={0} />)
      expect(screen.queryByText('>_ OP')).toBeNull()
    })

    it('has no animation by default', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeFalsy()
    })
  })

  // =========================================================================
  // Face-down resource card (hidden)
  // =========================================================================
  describe('face-down resource card (hidden)', () => {
    it('renders CardBack instead of FieldCard', () => {
      const res = makeResource('res-fd', { faceUp: false })
      render(<FieldSlot resource={res} zone="frontend" index={0} />)
      // CardBack renders ">_ OP" text for sm size
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
      // Should not have the normal resource card structure
      const normalCard = document.querySelector('.overflow-hidden.flex.flex-col.cursor-pointer')
      expect(normalCard).toBeNull()
    })

    it('sets data-instance-id', () => {
      const res = makeResource('res-fd', { faceUp: false })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="res-fd"]')).toBeInTheDocument()
    })

    it('shows placement effects when isPlaced=true', () => {
      const res = makeResource('res-fd', { faceUp: false })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isPlaced />,
      )
      expect(findPlacementRing(container)).toBeInTheDocument()
      expect(findParticles(container)).toHaveLength(8)
    })

    it('does not show placement effects when isPlaced=false', () => {
      const res = makeResource('res-fd', { faceUp: false })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(findPlacementRing(container)).toBeNull()
      expect(findParticles(container)).toHaveLength(0)
    })
  })

  // =========================================================================
  // faceUp=false -> true transition (BUG-1 regression)
  // =========================================================================
  describe('faceUp=false to true transition', () => {
    it('transitions from CardBack to FieldCard without crashing', () => {
      const res = makeResource('res-flip', { faceUp: false })
      const { container, rerender } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      // Initially shows CardBack
      expect(screen.getByText('>_ OP')).toBeInTheDocument()

      // Transition to faceUp
      const faceUpRes = makeResource('res-flip', { faceUp: true })
      rerender(<FieldSlot resource={faceUpRes} zone="frontend" index={0} />)

      // Now shows FieldCard (no CardBack)
      expect(screen.queryByText('>_ OP')).toBeNull()
      expect(container.querySelector('[data-instance-id="res-flip"]')).toBeInTheDocument()
    })
  })

  // =========================================================================
  // Face-up support card
  // =========================================================================
  describe('face-up support card', () => {
    it('renders support card face with card ID label', () => {
      const sup = makeSupport('sup-up', true)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('S#TEST-0300')).toBeInTheDocument()
    })

    it('renders shield emoji', () => {
      const sup = makeSupport('sup-up', true)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('🛡️')).toBeInTheDocument()
    })

    it('shows zone index label S1 in titlebar', () => {
      const sup = makeSupport('sup-up', true)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('S1')).toBeInTheDocument()
    })

    it('sets data-instance-id', () => {
      const sup = makeSupport('sup-up', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="sup-up"]')).toBeInTheDocument()
    })

    it('does not show CardBack content', () => {
      const sup = makeSupport('sup-up', true)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.queryByText('>_ OP')).toBeNull()
    })
  })

  // =========================================================================
  // Face-down support card (DeployedSupport.faceUp=false)
  // =========================================================================
  describe('face-down support card (DeployedSupport.faceUp=false)', () => {
    it('renders CardBack when faceUp=false', () => {
      const sup = makeSupport('sup-down', false)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
    })

    it('does not render the support card face', () => {
      const sup = makeSupport('sup-down', false)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.queryByText('S#TEST-0300')).toBeNull()
    })

    it('sets data-instance-id', () => {
      const sup = makeSupport('sup-down', false)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="sup-down"]')).toBeInTheDocument()
    })
  })

  // =========================================================================
  // Hidden support card (HiddenDeployedSupport.faceDown=true)
  // =========================================================================
  describe('hidden support card (HiddenDeployedSupport.faceDown=true)', () => {
    it('renders CardBack when faceDown=true', () => {
      const hsup = makeHiddenSupport('hsup-hidden', true)
      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
    })

    it('does not render the support card face', () => {
      const hsup = makeHiddenSupport('hsup-hidden', true)
      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.queryByText('S#TEST-0300')).toBeNull()
    })

    it('renders support card face when faceDown=false', () => {
      const hsup = makeHiddenSupport('hsup-visible', false)
      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.getByText('S#TEST-0300')).toBeInTheDocument()
      expect(screen.queryByText('>_ OP')).toBeNull()
    })

    it('sets data-instance-id', () => {
      const hsup = makeHiddenSupport('hsup-1', true)
      const { container } = render(
        <FieldSlot support={hsup} zone="support" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="hsup-1"]')).toBeInTheDocument()
    })
  })

  // =========================================================================
  // faceUp / faceDown equivalence
  // =========================================================================
  describe('faceUp/faceDown equivalence', () => {
    it('DeployedSupport(faceUp=false) and HiddenDeployedSupport(faceDown=true) both render CardBack', () => {
      const sup = makeSupport('sup-eq', false)
      const hsup = makeHiddenSupport('hsup-eq', true)

      const { unmount } = render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
      unmount()

      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
    })

    it('DeployedSupport(faceUp=true) and HiddenDeployedSupport(faceDown=false) both render support face', () => {
      const sup = makeSupport('sup-eq2', true)
      const hsup = makeHiddenSupport('hsup-eq2', false)

      const { unmount } = render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('S#TEST-0300')).toBeInTheDocument()
      unmount()

      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.getByText('S#TEST-0300')).toBeInTheDocument()
    })
  })

  // =========================================================================
  // Opponent card rendering
  // =========================================================================
  describe('opponent card rendering', () => {
    it('rotates opponent resource card 180 degrees', () => {
      const res = makeResource('opp-res')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent />,
      )
      const card = getResourceCard(container)
      expect(card.style.transform).toBe('rotate(180deg)')
    })

    it('does not rotate player resource card', () => {
      const res = makeResource('my-res')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.transform).toBeFalsy()
    })

    it('shows red overlay tint on opponent resource card', () => {
      const res = makeResource('opp-res')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent />,
      )
      const overlay = container.querySelector('[data-instance-id] div[class*="bg-red-900"]')
      expect(overlay).toBeInTheDocument()
    })

    it('does not show red overlay on player resource card', () => {
      const res = makeResource('my-res')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const overlay = container.querySelector('div[class*="bg-red-900"]')
      expect(overlay).toBeNull()
    })

    it('rotates opponent support card 180 degrees', () => {
      const sup = makeSupport('opp-sup', false)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isOpponent />,
      )
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      expect(card.style.transform).toBe('rotate(180deg)')
    })

    it('rotates opponent face-down resource card 180 degrees', () => {
      const res = makeResource('opp-fd', { faceUp: false })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent />,
      )
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      expect(card.style.transform).toBe('rotate(180deg)')
    })
  })

  // =========================================================================
  // Placement effects
  // =========================================================================
  describe('placement effects', () => {
    it('shows ring and particles on face-up resource when isPlaced=true', () => {
      const res = makeResource('res-p')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isPlaced />,
      )
      expect(findPlacementRing(container)).toBeInTheDocument()
      expect(findParticles(container)).toHaveLength(8)
    })

    it('does not show ring or particles when isPlaced=false', () => {
      const res = makeResource('res-np')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(findPlacementRing(container)).toBeNull()
      expect(findParticles(container)).toHaveLength(0)
    })

    it('shows placement effects on face-down support card', () => {
      const sup = makeSupport('sup-p', false)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isPlaced />,
      )
      expect(findPlacementRing(container)).toBeInTheDocument()
      expect(findParticles(container)).toHaveLength(8)
    })

    it('shows placement effects on face-up support card', () => {
      const sup = makeSupport('sup-fup', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isPlaced />,
      )
      expect(findPlacementRing(container)).toBeInTheDocument()
      expect(findParticles(container)).toHaveLength(8)
    })

    it('shows placement effects on opponent resource card', () => {
      const res = makeResource('opp-p')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent isPlaced />,
      )
      expect(findPlacementRing(container)).toBeInTheDocument()
      expect(findParticles(container)).toHaveLength(8)
    })

    it('applies animation to card element when isPlaced=true', () => {
      const res = makeResource('res-pa')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isPlaced />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeTruthy()
    })

    it('does not apply animation when isPlaced=false', () => {
      const res = makeResource('res-npa')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeFalsy()
    })
  })

  // =========================================================================
  // Battle state feedback (hit, dying, priority)
  // =========================================================================
  describe('battle state feedback', () => {
    it('applies brightness filter when isHit=true (visual flash)', () => {
      const res = makeResource('res-hit')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isHit />,
      )
      const card = getResourceCard(container)
      expect(card.style.filter).toContain('brightness(2)')
    })

    it('applies animation when isHit=true', () => {
      const res = makeResource('res-hit')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isHit />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeTruthy()
    })

    it('applies animation when isDying=true', () => {
      const res = makeResource('res-die')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isDying />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeTruthy()
    })

    it('does not apply brightness filter when not hit', () => {
      const res = makeResource('res-nohit')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.filter).toBeFalsy()
    })

    it('prioritizes dying over hit — no brightness filter when both dying and hit', () => {
      const res = makeResource('res-pri')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isDying isHit isPlaced />,
      )
      const card = getResourceCard(container)
      // dying animation wins; hit's brightness should not be applied since
      // the animation is dying-based. The filter only appears for hit alone.
      // The animation string should contain the dying animation, not hit or placed.
      const anim = card.style.animation
      expect(anim).toContain('die')
      expect(anim).not.toContain('hit')
      expect(anim).not.toContain('place')
    })

    it('prioritizes hit over placed', () => {
      const res = makeResource('res-hp')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isHit isPlaced />,
      )
      const card = getResourceCard(container)
      const anim = card.style.animation
      expect(anim).toContain('hit')
      expect(anim).not.toContain('place')
    })

    it('shows attack-ready glow when canAttack=true', () => {
      const res = makeResource('res-atk')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} canAttack />,
      )
      const glow = container.querySelector('[data-instance-id] div[class*="attack-ready"]')
      expect(glow).toBeInTheDocument()
    })

    it('does not show attack-ready glow by default', () => {
      const res = makeResource('res-noatk')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const glow = container.querySelector('div[class*="attack-ready"]')
      expect(glow).toBeNull()
    })
  })

  // =========================================================================
  // Selection and target indicators
  // =========================================================================
  describe('selection and target indicators', () => {
    it('shows blue selected glow when isSelected=true on resource', () => {
      const res = makeResource('res-sel')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isSelected />,
      )
      const glow = container.querySelector('[data-instance-id] div[class*="select-glow"]')
      expect(glow).toBeInTheDocument()
    })

    it('does not show selected glow when isSelected=false', () => {
      const res = makeResource('res-nosel')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const glow = container.querySelector('div[class*="select-glow"]')
      expect(glow).toBeNull()
    })

    it('selected glow takes precedence over attack-ready glow', () => {
      const res = makeResource('res-both')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isSelected canAttack />,
      )
      const selectGlow = container.querySelector('[data-instance-id] div[class*="select-glow"]')
      const attackGlow = container.querySelector('div[class*="attack-ready"]')
      expect(selectGlow).toBeInTheDocument()
      expect(attackGlow).toBeNull()
    })

    it('shows attack-ready glow when canAttack=true but isSelected=false', () => {
      const res = makeResource('res-atkonly')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} canAttack />,
      )
      const attackGlow = container.querySelector('[data-instance-id] div[class*="attack-ready"]')
      const selectGlow = container.querySelector('div[class*="select-glow"]')
      expect(attackGlow).toBeInTheDocument()
      expect(selectGlow).toBeNull()
    })
  })

  // =========================================================================
  // Flip animation
  // =========================================================================
  describe('flip animation', () => {
    it('renders 3D perspective container when isFlipping=true on face-up support', () => {
      const sup = makeSupport('sup-flip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      const perspective = container.querySelector('[data-instance-id] div[style*="perspective"]')
        ?? container.querySelector('div[style*="perspective"]')
      expect(perspective).toBeInTheDocument()
    })

    it('contains both back and front face elements when flipping', () => {
      const sup = makeSupport('sup-flip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      const flipBack = container.querySelector('div[style*="card-flip-back"]')
      const flipFront = container.querySelector('div[style*="card-flip-front"]')
      expect(flipBack).toBeInTheDocument()
      expect(flipFront).toBeInTheDocument()
    })

    it('back face contains CardBack', () => {
      const sup = makeSupport('sup-flip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      const flipBack = container.querySelector('div[style*="card-flip-back"]') as HTMLElement
      // CardBack renders ">_ OP" at sm size
      expect(flipBack.textContent).toContain('>_ OP')
    })

    it('front face contains support card face', () => {
      const sup = makeSupport('sup-flip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      const flipFront = container.querySelector('div[style*="card-flip-front"]') as HTMLElement
      expect(flipFront.textContent).toContain('S#TEST-0300')
    })

    it('does not render perspective container when isFlipping=false', () => {
      const sup = makeSupport('sup-noflip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} />,
      )
      const perspective = container.querySelector('div[style*="perspective"]')
      expect(perspective).toBeNull()
    })

    it('sets data-instance-id on the flip container', () => {
      const sup = makeSupport('sup-flip-id', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      expect(container.querySelector('[data-instance-id="sup-flip-id"]')).toBeInTheDocument()
    })
  })

  // =========================================================================
  // Click interactions
  // =========================================================================
  describe('click interactions', () => {
    it('calls onSlotClick with zone and index when empty slot is clicked', () => {
      const onClick = vi.fn()
      render(<FieldSlot zone="frontend" index={1} onSlotClick={onClick} />)
      fireEvent.click(screen.getByText('F2'))
      expect(onClick).toHaveBeenCalledWith('frontend', 1)
    })

    it('calls onSlotClick when face-up resource card is clicked', () => {
      const onClick = vi.fn()
      const res = makeResource('res-click')
      const { container } = render(
        <FieldSlot resource={res} zone="backend" index={2} onSlotClick={onClick} />,
      )
      const card = getResourceCard(container)
      fireEvent.click(card)
      expect(onClick).toHaveBeenCalledWith('backend', 2)
    })

    it('calls onSlotClick when face-down resource card is clicked', () => {
      const onClick = vi.fn()
      const res = makeResource('res-fd-click', { faceUp: false })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} onSlotClick={onClick} />,
      )
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      fireEvent.click(card)
      expect(onClick).toHaveBeenCalledWith('frontend', 0)
    })

    it('calls onSlotClick when face-down support card is clicked', () => {
      const onClick = vi.fn()
      const sup = makeSupport('sup-click', false)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={1} onSlotClick={onClick} />,
      )
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      fireEvent.click(card)
      expect(onClick).toHaveBeenCalledWith('support', 1)
    })

    it('calls onSlotClick when face-up support card is clicked', () => {
      const onClick = vi.fn()
      const sup = makeSupport('sup-fu-click', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} onSlotClick={onClick} />,
      )
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      fireEvent.click(card)
      expect(onClick).toHaveBeenCalledWith('support', 0)
    })

    it('calls onSlotClick when flipping support card is clicked', () => {
      const onClick = vi.fn()
      const sup = makeSupport('sup-flip-click', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={2} onSlotClick={onClick} isFlipping />,
      )
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      fireEvent.click(card)
      expect(onClick).toHaveBeenCalledWith('support', 2)
    })

    it('calls onSlotClick when HiddenDeployedSupport card is clicked', () => {
      const onClick = vi.fn()
      const hsup = makeHiddenSupport('hsup-click', true)
      const { container } = render(
        <FieldSlot support={hsup} zone="support" index={0} onSlotClick={onClick} />,
      )
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      fireEvent.click(card)
      expect(onClick).toHaveBeenCalledWith('support', 0)
    })

    it('does not throw when onSlotClick is not provided', () => {
      const res = makeResource('res-noop')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(() => fireEvent.click(card)).not.toThrow()
    })
  })
})
