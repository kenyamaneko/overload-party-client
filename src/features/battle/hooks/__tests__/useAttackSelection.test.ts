import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAttackSelection } from '../useAttackSelection'
import type { Field, OpponentField, DeployedResource } from '@/types/game'

// --- Helpers ---

function makeResource(id: string, overrides?: Partial<DeployedResource>): DeployedResource {
  return {
    instanceID: id,
    cardID: 'TEST-0101',
    artNo: 0,
    rank: 'small',
    instanceFamily: '',
    currentAV: 500,
    maxAV: 500,
    currentTP: 700,
    maxTP: 700,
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

function makeMyField(frontends: DeployedResource[] = []): Field {
  return {
    frontend: frontends,
    backend: [],
    support: [],
  }
}

function makeOpponentField(frontends: DeployedResource[] = []): OpponentField {
  return {
    frontend: frontends,
    backend: [],
    support: [],
  }
}

const defaultOptions = {
  currentPhase: 'battle' as string | null,
  currentTurn: 3,
  isMyTurn: true,
  isAnimating: false,
  myField: makeMyField([makeResource('f0'), makeResource('f1')]),
  opponentField: makeOpponentField([makeResource('of0'), makeResource('of1')]),
  attackableIds: new Set(['f0', 'f1']),
  canAttackWith: vi.fn((id: string) => {
    if (id === 'f0') return ['of0', 'of1']
    if (id === 'f1') return ['of0']
    return []
  }),
  attack: vi.fn(),
}

function renderAttackSelection(overrides?: Partial<typeof defaultOptions>) {
  const opts = { ...defaultOptions, ...overrides }
  if (!overrides?.canAttackWith) opts.canAttackWith = vi.fn(defaultOptions.canAttackWith)
  if (!overrides?.attack) opts.attack = vi.fn()
  return renderHook(() => useAttackSelection(opts))
}

describe('攻撃対象の選択', () => {
  it('クリック前は攻撃者が未選択でターゲットが空になる', () => {
    const { result } = renderAttackSelection()
    expect(result.current.selectedAttackerId).toBeNull()
    expect(result.current.attackTargetIds.size).toBe(0)
  })

  describe('攻撃者の選択 (handleMyFieldClick)', () => {
    it('攻撃可能なカードをクリックすると、そのカードが攻撃者になりターゲットが設定される', () => {
      const canAttackWith = vi.fn(() => ['of0', 'of1'])
      const { result } = renderAttackSelection({ canAttackWith })

      act(() => result.current.handleMyFieldClick('frontend', 0))

      expect(result.current.selectedAttackerId).toBe('f0')
      expect(result.current.attackTargetIds).toEqual(new Set(['of0', 'of1']))
      expect(canAttackWith).toHaveBeenCalledWith('f0')
    })

    it('選択中の攻撃者を再クリックすると、選択が解除される', () => {
      const { result } = renderAttackSelection()

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
      expect(result.current.attackTargetIds.size).toBe(0)
    })

    it('別の攻撃可能なカードをクリックすると、攻撃者とターゲットが切り替わる', () => {
      const canAttackWith = vi.fn((id: string) =>
        id === 'f0' ? ['of0', 'of1'] : ['of0'],
      )
      const { result } = renderAttackSelection({ canAttackWith })

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')
      expect(result.current.attackTargetIds).toEqual(new Set(['of0', 'of1']))

      act(() => result.current.handleMyFieldClick('frontend', 1))
      expect(result.current.selectedAttackerId).toBe('f1')
      expect(result.current.attackTargetIds).toEqual(new Set(['of0']))
    })

    it.each<{ label: string; overrides: Partial<typeof defaultOptions>; zone: string; index: number }>([
      // attackableIds に含まれない f1 (index 1) はクリックしても選択されない
      { label: '攻撃不可のカードをクリックしたとき', overrides: { attackableIds: new Set(['f0']) }, zone: 'frontend', index: 1 },
      // frontend は 0,1 に f0/f1 のみ、index 2 は空きスロット
      { label: '空きスロットをクリックしたとき', overrides: {}, zone: 'frontend', index: 2 },
      // frontend のみ攻撃可能なので backend のカードは attackableIds に入らない
      { label: 'backend ゾーンのカードをクリックしたとき', overrides: { myField: { frontend: [], backend: [makeResource('b0')], support: [] }, attackableIds: new Set<string>() }, zone: 'backend', index: 0 },
    ])('$label、攻撃者が未選択のままになる', ({ overrides, zone, index }) => {
      const { result } = renderAttackSelection(overrides)
      act(() => result.current.handleMyFieldClick(zone, index))
      expect(result.current.selectedAttackerId).toBeNull()
    })
  })

  describe('フェーズ・ターンによるガード', () => {
    it.each<{ label: string; overrides: Partial<typeof defaultOptions> }>([
      { label: 'フェーズが battle でない (main) とき', overrides: { currentPhase: 'main' } },
      { label: 'フェーズが null のとき', overrides: { currentPhase: null } },
      { label: '自分の手番でないとき', overrides: { isMyTurn: false } },
      { label: 'アニメーション中のとき', overrides: { isAnimating: true } },
      { label: 'myField が null のとき', overrides: { myField: undefined } },
    ])('$label、クリックが無視され攻撃者が未選択のままになる', ({ overrides }) => {
      const { result } = renderAttackSelection(overrides)
      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBeNull()
    })
  })

  describe('攻撃の実行 (handleOpponentFieldClick)', () => {
    it('有効なターゲットをクリックすると、attack コールバックが呼ばれ選択がクリアされる', () => {
      const attack = vi.fn()
      const { result } = renderAttackSelection({ attack })

      act(() => result.current.handleMyFieldClick('frontend', 0))

      act(() => result.current.handleOpponentFieldClick('frontend', 0))

      expect(attack).toHaveBeenCalledWith('f0', 'of0')
      expect(result.current.selectedAttackerId).toBeNull()
      expect(result.current.attackTargetIds.size).toBe(0)
    })

    it('ターゲット対象外の相手カードをクリックしても、attack は呼ばれず選択が維持される', () => {
      const canAttackWith = vi.fn(() => ['of0']) // 有効なターゲットは of0 のみ
      const attack = vi.fn()
      const { result } = renderAttackSelection({ canAttackWith, attack })

      act(() => result.current.handleMyFieldClick('frontend', 0))
      act(() => result.current.handleOpponentFieldClick('frontend', 1)) // of1 は対象外

      expect(attack).not.toHaveBeenCalled()
      // 選択は維持される（プレイヤーがターゲットを外した場合はリトライ可能）
      expect(result.current.selectedAttackerId).toBe('f0')
    })

    it('空きの相手スロットをクリックしても、attack は呼ばれない', () => {
      const attack = vi.fn()
      const { result } = renderAttackSelection({ attack })

      act(() => result.current.handleMyFieldClick('frontend', 0))
      act(() => result.current.handleOpponentFieldClick('frontend', 2)) // index 2 は空きスロット

      expect(attack).not.toHaveBeenCalled()
    })

    it('攻撃者が未選択のまま相手カードをクリックしても、attack は呼ばれない', () => {
      const attack = vi.fn()
      const { result } = renderAttackSelection({ attack })

      act(() => result.current.handleOpponentFieldClick('frontend', 0))
      expect(attack).not.toHaveBeenCalled()
    })

    it('opponentField が null のとき、相手カードをクリックしても attack は呼ばれない', () => {
      const attack = vi.fn()
      const { result } = renderAttackSelection({ attack, opponentField: undefined })

      // 手動で選択状態を設定（内部ステート経由では動かないが、ガードは opponentField をチェック）
      act(() => result.current.handleMyFieldClick('frontend', 0))
      act(() => result.current.handleOpponentFieldClick('frontend', 0))
      expect(attack).not.toHaveBeenCalled()
    })
  })

  describe('選択のクリア (clearAttackSelection)', () => {
    it('攻撃者とターゲットがクリアされる', () => {
      const { result } = renderAttackSelection()

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')

      act(() => result.current.clearAttackSelection())
      expect(result.current.selectedAttackerId).toBeNull()
      expect(result.current.attackTargetIds.size).toBe(0)
    })

    it('何も選択されていない状態で呼んでも安全に動作する', () => {
      const { result } = renderAttackSelection()
      act(() => result.current.clearAttackSelection())
      expect(result.current.selectedAttackerId).toBeNull()
    })
  })

  describe('フェーズ・ターン・手番の変更時の自動リセット', () => {
    it.each<{ label: string; initial: typeof defaultOptions; changed: typeof defaultOptions }>([
      { label: 'フェーズ', initial: { ...defaultOptions, currentPhase: 'battle' }, changed: { ...defaultOptions, currentPhase: 'end' } },
      { label: 'ターン', initial: { ...defaultOptions, currentTurn: 3 }, changed: { ...defaultOptions, currentTurn: 4 } },
      { label: '自分の手番', initial: { ...defaultOptions, isMyTurn: true }, changed: { ...defaultOptions, isMyTurn: false } },
    ])('$label が変わると選択がリセットされる', ({ initial, changed }) => {
      const { result, rerender } = renderHook(
        ({ opts }) => useAttackSelection(opts),
        { initialProps: { opts: initial } },
      )

      act(() => result.current.handleMyFieldClick('frontend', 0))
      expect(result.current.selectedAttackerId).toBe('f0')

      rerender({ opts: changed })
      expect(result.current.selectedAttackerId).toBeNull()
    })
  })

  it('未知のゾーン名をクリックしても、攻撃者は未選択のままになる', () => {
    const { result } = renderAttackSelection()
    act(() => result.current.handleMyFieldClick('unknown_zone', 0))
    expect(result.current.selectedAttackerId).toBeNull()
  })
})
