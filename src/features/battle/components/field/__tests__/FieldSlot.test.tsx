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

describe('FieldSlot の表示と操作', () => {
  describe('空きスロットの表示', () => {
    it.each([
      { zone: 'frontend', index: 0, label: 'F1' },
      { zone: 'backend', index: 1, label: 'B2' },
      { zone: 'support', index: 2, label: 'S3' },
    ] as const)('zone=$zone index=$index のとき、ゾーンラベル $label を表示する', ({ zone, index, label }) => {
      render(<FieldSlot zone={zone} index={index} />)
      expect(screen.getByText(label)).toBeInTheDocument()
    })

    it('空きスロットはアクセシビリティのため button 要素として描画される', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} />)
      expect(container.querySelector('button')).toBeInTheDocument()
    })

    it('isHighlighted=true のとき、button にパルスアニメーション (animate-) が適用される', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} isHighlighted />)
      const button = container.querySelector('button')!
      expect(button.className).toContain('animate-')
    })

    it('isHighlighted を指定しないとき、破線の枠線 (border-dashed) を表示する', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} />)
      const border = container.querySelector('div.border-dashed')
      expect(border).toBeInTheDocument()
    })

    it('isSelected=true のとき、button に選択グロー (select-glow) が適用される', () => {
      const { container } = render(<FieldSlot zone="frontend" index={0} isSelected />)
      const button = container.querySelector('button')!
      expect(button.className).toContain('select-glow')
    })
  })

  describe('表向きリソースカードの表示', () => {
    it('表向きリソースカードを表示すると、data-instance-id が付与される', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="res-1"]')).toBeInTheDocument()
    })

    it('表向きリソースカードのカード構造 (overflow-hidden コンテナ) を描画する', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = container.querySelector('.overflow-hidden.flex.flex-col.cursor-pointer')
      expect(card).toBeInTheDocument()
    })

    it('表向きリソースカードは裏面 (>_ OP) を表示しない', () => {
      const res = makeResource('res-1')
      render(<FieldSlot resource={res} zone="frontend" index={0} />)
      expect(screen.queryByText('>_ OP')).toBeNull()
    })

    it('isPlaced 等を指定しないとき、リソースカードにアニメーションを適用しない', () => {
      const res = makeResource('res-1')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeFalsy()
    })
  })

  describe('裏向きリソースカード (faceUp=false) の表示', () => {
    it('faceUp=false のとき、通常のカード構造でなく裏面 (>_ OP) を表示する', () => {
      const res = makeResource('res-fd', { faceUp: false })
      render(<FieldSlot resource={res} zone="frontend" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
      const normalCard = document.querySelector('.overflow-hidden.flex.flex-col.cursor-pointer')
      expect(normalCard).toBeNull()
    })

    it('faceUp=false のとき、data-instance-id が付与される', () => {
      const res = makeResource('res-fd', { faceUp: false })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="res-fd"]')).toBeInTheDocument()
    })

    it('isPlaced=true のとき、配置リングとパーティクルを 8 個表示する', () => {
      const res = makeResource('res-fd', { faceUp: false })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isPlaced />,
      )
      expect(findPlacementRing(container)).toBeInTheDocument()
      expect(findParticles(container)).toHaveLength(8)
    })

    it('isPlaced を指定しないとき、配置リングもパーティクルも表示しない', () => {
      const res = makeResource('res-fd', { faceUp: false })
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(findPlacementRing(container)).toBeNull()
      expect(findParticles(container)).toHaveLength(0)
    })
  })

  describe('faceUp が false から true へ遷移したときの表示', () => {
    // faceUp 切り替え時にクラッシュした不具合 (BUG-1) の再発防止
    it('faceUp を false から true に変えると、裏面 (>_ OP) からカード表示へクラッシュせず切り替わる', () => {
      const res = makeResource('res-flip', { faceUp: false })
      const { container, rerender } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(screen.getByText('>_ OP')).toBeInTheDocument()

      const faceUpRes = makeResource('res-flip', { faceUp: true })
      rerender(<FieldSlot resource={faceUpRes} zone="frontend" index={0} />)

      expect(screen.queryByText('>_ OP')).toBeNull()
      expect(container.querySelector('[data-instance-id="res-flip"]')).toBeInTheDocument()
    })
  })

  describe('表向きサポートカードの表示', () => {
    it('表向きサポートカードにカード ID ラベル S#TEST-0300 を表示する', () => {
      const sup = makeSupport('sup-up', true)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('S#TEST-0300')).toBeInTheDocument()
    })

    it('表向きサポートカードに盾の絵文字 🛡️ を表示する', () => {
      const sup = makeSupport('sup-up', true)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('🛡️')).toBeInTheDocument()
    })

    it('タイトルバーにゾーンラベル S1 を表示する', () => {
      const sup = makeSupport('sup-up', true)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('S1')).toBeInTheDocument()
    })

    it('表向きサポートカードに data-instance-id が付与される', () => {
      const sup = makeSupport('sup-up', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="sup-up"]')).toBeInTheDocument()
    })

    it('表向きサポートカードは裏面 (>_ OP) を表示しない', () => {
      const sup = makeSupport('sup-up', true)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.queryByText('>_ OP')).toBeNull()
    })
  })

  describe('裏向きサポートカード (DeployedSupport.faceUp=false) の表示', () => {
    it('faceUp=false のとき、裏面 (>_ OP) を表示する', () => {
      const sup = makeSupport('sup-down', false)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
    })

    it('faceUp=false のとき、サポートカードの表面 (S#TEST-0300) を表示しない', () => {
      const sup = makeSupport('sup-down', false)
      render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.queryByText('S#TEST-0300')).toBeNull()
    })

    it('faceUp=false のとき、data-instance-id が付与される', () => {
      const sup = makeSupport('sup-down', false)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="sup-down"]')).toBeInTheDocument()
    })
  })

  describe('秘匿サポートカード (HiddenDeployedSupport.faceDown) の表示', () => {
    it('faceDown=true のとき、裏面 (>_ OP) を表示する', () => {
      const hsup = makeHiddenSupport('hsup-hidden', true)
      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
    })

    it('faceDown=true のとき、サポートカードの表面 (S#TEST-0300) を表示しない', () => {
      const hsup = makeHiddenSupport('hsup-hidden', true)
      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.queryByText('S#TEST-0300')).toBeNull()
    })

    it('faceDown=false のとき、サポートカードの表面 (S#TEST-0300) を表示する', () => {
      const hsup = makeHiddenSupport('hsup-visible', false)
      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.getByText('S#TEST-0300')).toBeInTheDocument()
      expect(screen.queryByText('>_ OP')).toBeNull()
    })

    it('faceDown=true のとき、data-instance-id が付与される', () => {
      const hsup = makeHiddenSupport('hsup-1', true)
      const { container } = render(
        <FieldSlot support={hsup} zone="support" index={0} />,
      )
      expect(container.querySelector('[data-instance-id="hsup-1"]')).toBeInTheDocument()
    })
  })

  describe('DeployedSupport の faceUp と HiddenDeployedSupport の faceDown の等価性', () => {
    it('DeployedSupport(faceUp=false) と HiddenDeployedSupport(faceDown=true) はどちらも裏面 (>_ OP) を表示する', () => {
      const sup = makeSupport('sup-eq', false)
      const hsup = makeHiddenSupport('hsup-eq', true)

      const { unmount } = render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
      unmount()

      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.getByText('>_ OP')).toBeInTheDocument()
    })

    it('DeployedSupport(faceUp=true) と HiddenDeployedSupport(faceDown=false) はどちらもサポートカードの表面 (S#TEST-0300) を表示する', () => {
      const sup = makeSupport('sup-eq2', true)
      const hsup = makeHiddenSupport('hsup-eq2', false)

      const { unmount } = render(<FieldSlot support={sup} zone="support" index={0} />)
      expect(screen.getByText('S#TEST-0300')).toBeInTheDocument()
      unmount()

      render(<FieldSlot support={hsup} zone="support" index={0} />)
      expect(screen.getByText('S#TEST-0300')).toBeInTheDocument()
    })
  })

  describe('対戦相手のカード表示', () => {
    it('isOpponent=true のとき、表向きリソースカードを 180 度回転する', () => {
      const res = makeResource('opp-res')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent />,
      )
      const card = getResourceCard(container)
      expect(card.style.transform).toBe('rotate(180deg)')
    })

    it('isOpponent を指定しないとき、リソースカードを回転しない', () => {
      const res = makeResource('my-res')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.transform).toBeFalsy()
    })

    it('isOpponent=true のとき、リソースカードに赤いオーバーレイ (bg-red-900) を重ねる', () => {
      const res = makeResource('opp-res')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isOpponent />,
      )
      const overlay = container.querySelector('[data-instance-id] div[class*="bg-red-900"]')
      expect(overlay).toBeInTheDocument()
    })

    it('isOpponent を指定しないとき、赤いオーバーレイ (bg-red-900) を重ねない', () => {
      const res = makeResource('my-res')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const overlay = container.querySelector('div[class*="bg-red-900"]')
      expect(overlay).toBeNull()
    })

    it.each([
      { name: '裏向きサポートカード', element: <FieldSlot support={makeSupport('opp-sup', false)} zone="support" index={0} isOpponent /> },
      { name: '裏向きリソースカード', element: <FieldSlot resource={makeResource('opp-fd', { faceUp: false })} zone="frontend" index={0} isOpponent /> },
    ])('isOpponent=true のとき、$name を 180 度回転する', ({ element }) => {
      const { container } = render(element)
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      expect(card.style.transform).toBe('rotate(180deg)')
    })
  })

  describe('配置エフェクトの表示', () => {
    it.each([
      { name: '表向きリソースカード', element: <FieldSlot resource={makeResource('res-p')} zone="frontend" index={0} isPlaced /> },
      { name: '裏向きサポートカード', element: <FieldSlot support={makeSupport('sup-p', false)} zone="support" index={0} isPlaced /> },
      { name: '表向きサポートカード', element: <FieldSlot support={makeSupport('sup-fup', true)} zone="support" index={0} isPlaced /> },
      { name: '対戦相手のリソースカード', element: <FieldSlot resource={makeResource('opp-p')} zone="frontend" index={0} isOpponent isPlaced /> },
    ])('$name に isPlaced=true を指定すると、配置リングとパーティクルを 8 個表示する', ({ element }) => {
      const { container } = render(element)
      expect(findPlacementRing(container)).toBeInTheDocument()
      expect(findParticles(container)).toHaveLength(8)
    })

    it('isPlaced を指定しないとき、配置リングもパーティクルも表示しない', () => {
      const res = makeResource('res-np')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      expect(findPlacementRing(container)).toBeNull()
      expect(findParticles(container)).toHaveLength(0)
    })

    it('isPlaced=true のとき、カード要素にアニメーションを適用する', () => {
      const res = makeResource('res-pa')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isPlaced />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeTruthy()
    })

    it('isPlaced を指定しないとき、カード要素にアニメーションを適用しない', () => {
      const res = makeResource('res-npa')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.animation).toBeFalsy()
    })
  })

  describe('戦闘状態フィードバック (被弾・退場・優先度) の表示', () => {
    it('isHit=true のとき、リソースカードに brightness(2) のフィルターを適用する', () => {
      const res = makeResource('res-hit')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isHit />,
      )
      const card = getResourceCard(container)
      expect(card.style.filter).toContain('brightness(2)')
    })

    it.each([
      { name: 'isHit=true', element: <FieldSlot resource={makeResource('res-hit')} zone="frontend" index={0} isHit /> },
      { name: 'isDying=true', element: <FieldSlot resource={makeResource('res-die')} zone="frontend" index={0} isDying /> },
    ])('$name のとき、リソースカードにアニメーションを適用する', ({ element }) => {
      const { container } = render(element)
      const card = getResourceCard(container)
      expect(card.style.animation).toBeTruthy()
    })

    it('isHit を指定しないとき、brightness フィルターを適用しない', () => {
      const res = makeResource('res-nohit')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(card.style.filter).toBeFalsy()
    })

    it('isDying と isHit がどちらも true のとき、退場 (die) アニメーションを優先し hit・place は選ばない', () => {
      const res = makeResource('res-pri')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isDying isHit isPlaced />,
      )
      const card = getResourceCard(container)
      const anim = card.style.animation
      expect(anim).toContain('die')
      expect(anim).not.toContain('hit')
      expect(anim).not.toContain('place')
    })

    it('isHit と isPlaced がどちらも true のとき、被弾 (hit) アニメーションを優先し place は選ばない', () => {
      const res = makeResource('res-hp')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isHit isPlaced />,
      )
      const card = getResourceCard(container)
      const anim = card.style.animation
      expect(anim).toContain('hit')
      expect(anim).not.toContain('place')
    })

    it('canAttack=true のとき、攻撃可能グロー (attack-ready) を表示する', () => {
      const res = makeResource('res-atk')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} canAttack />,
      )
      const glow = container.querySelector('[data-instance-id] div[class*="attack-ready"]')
      expect(glow).toBeInTheDocument()
    })

    it('canAttack を指定しないとき、攻撃可能グロー (attack-ready) を表示しない', () => {
      const res = makeResource('res-noatk')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const glow = container.querySelector('div[class*="attack-ready"]')
      expect(glow).toBeNull()
    })
  })

  describe('選択とターゲット表示', () => {
    it('isSelected=true のとき、リソースカードに青い選択グロー (select-glow) を表示する', () => {
      const res = makeResource('res-sel')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isSelected />,
      )
      const glow = container.querySelector('[data-instance-id] div[class*="select-glow"]')
      expect(glow).toBeInTheDocument()
    })

    it('isSelected を指定しないとき、選択グロー (select-glow) を表示しない', () => {
      const res = makeResource('res-nosel')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const glow = container.querySelector('div[class*="select-glow"]')
      expect(glow).toBeNull()
    })

    it('isSelected と canAttack がどちらも true のとき、選択グロー (select-glow) を優先し攻撃可能グロー (attack-ready) は表示しない', () => {
      const res = makeResource('res-both')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} isSelected canAttack />,
      )
      const selectGlow = container.querySelector('[data-instance-id] div[class*="select-glow"]')
      const attackGlow = container.querySelector('div[class*="attack-ready"]')
      expect(selectGlow).toBeInTheDocument()
      expect(attackGlow).toBeNull()
    })

    it('canAttack=true で isSelected を指定しないとき、攻撃可能グロー (attack-ready) を表示する', () => {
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

  describe('反転アニメーション (isFlipping) の表示', () => {
    it('isFlipping=true のとき、表向きサポートカードに 3D 遠近コンテナ (perspective) を描画する', () => {
      const sup = makeSupport('sup-flip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      const perspective = container.querySelector('[data-instance-id] div[style*="perspective"]')
        ?? container.querySelector('div[style*="perspective"]')
      expect(perspective).toBeInTheDocument()
    })

    it('isFlipping=true のとき、裏面 (card-flip-back) と表面 (card-flip-front) の両要素を描画する', () => {
      const sup = makeSupport('sup-flip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      const flipBack = container.querySelector('div[style*="card-flip-back"]')
      const flipFront = container.querySelector('div[style*="card-flip-front"]')
      expect(flipBack).toBeInTheDocument()
      expect(flipFront).toBeInTheDocument()
    })

    it('反転時の裏面に裏面カード (>_ OP) を含む', () => {
      const sup = makeSupport('sup-flip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      const flipBack = container.querySelector('div[style*="card-flip-back"]') as HTMLElement
      expect(flipBack.textContent).toContain('>_ OP')
    })

    it('反転時の表面にサポートカードの表面 (S#TEST-0300) を含む', () => {
      const sup = makeSupport('sup-flip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      const flipFront = container.querySelector('div[style*="card-flip-front"]') as HTMLElement
      expect(flipFront.textContent).toContain('S#TEST-0300')
    })

    it('isFlipping を指定しないとき、遠近コンテナ (perspective) を描画しない', () => {
      const sup = makeSupport('sup-noflip', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} />,
      )
      const perspective = container.querySelector('div[style*="perspective"]')
      expect(perspective).toBeNull()
    })

    it('isFlipping=true のとき、反転コンテナに data-instance-id が付与される', () => {
      const sup = makeSupport('sup-flip-id', true)
      const { container } = render(
        <FieldSlot support={sup} zone="support" index={0} isFlipping />,
      )
      expect(container.querySelector('[data-instance-id="sup-flip-id"]')).toBeInTheDocument()
    })
  })

  describe('クリック操作', () => {
    it('空きスロットをクリックすると、onSlotClick が zone と index 付きで呼ばれる', () => {
      const onClick = vi.fn()
      render(<FieldSlot zone="frontend" index={1} onSlotClick={onClick} />)
      fireEvent.click(screen.getByText('F2'))
      expect(onClick).toHaveBeenCalledWith('frontend', 1)
    })

    it('表向きリソースカードをクリックすると、onSlotClick が zone と index 付きで呼ばれる', () => {
      const onClick = vi.fn()
      const res = makeResource('res-click')
      const { container } = render(
        <FieldSlot resource={res} zone="backend" index={2} onSlotClick={onClick} />,
      )
      const card = getResourceCard(container)
      fireEvent.click(card)
      expect(onClick).toHaveBeenCalledWith('backend', 2)
    })

    it.each([
      {
        name: '裏向きリソースカード',
        zone: 'frontend',
        index: 0,
        build: (onSlotClick: (zone: string, index: number) => void) => (
          <FieldSlot resource={makeResource('res-fd-click', { faceUp: false })} zone="frontend" index={0} onSlotClick={onSlotClick} />
        ),
      },
      {
        name: '裏向きサポートカード',
        zone: 'support',
        index: 1,
        build: (onSlotClick: (zone: string, index: number) => void) => (
          <FieldSlot support={makeSupport('sup-click', false)} zone="support" index={1} onSlotClick={onSlotClick} />
        ),
      },
      {
        name: '表向きサポートカード',
        zone: 'support',
        index: 0,
        build: (onSlotClick: (zone: string, index: number) => void) => (
          <FieldSlot support={makeSupport('sup-fu-click', true)} zone="support" index={0} onSlotClick={onSlotClick} />
        ),
      },
      {
        name: '反転中のサポートカード',
        zone: 'support',
        index: 2,
        build: (onSlotClick: (zone: string, index: number) => void) => (
          <FieldSlot support={makeSupport('sup-flip-click', true)} zone="support" index={2} onSlotClick={onSlotClick} isFlipping />
        ),
      },
      {
        name: 'HiddenDeployedSupport カード',
        zone: 'support',
        index: 0,
        build: (onSlotClick: (zone: string, index: number) => void) => (
          <FieldSlot support={makeHiddenSupport('hsup-click', true)} zone="support" index={0} onSlotClick={onSlotClick} />
        ),
      },
    ])('$name をクリックすると、onSlotClick が zone=$zone・index=$index で呼ばれる', ({ zone, index, build }) => {
      const onClick = vi.fn()
      const { container } = render(build(onClick))
      const card = container.querySelector('[data-instance-id]') as HTMLElement
      fireEvent.click(card)
      expect(onClick).toHaveBeenCalledWith(zone, index)
    })

    it('onSlotClick を渡さないとき、クリックしても例外を投げない', () => {
      const res = makeResource('res-noop')
      const { container } = render(
        <FieldSlot resource={res} zone="frontend" index={0} />,
      )
      const card = getResourceCard(container)
      expect(() => fireEvent.click(card)).not.toThrow()
    })
  })
})
