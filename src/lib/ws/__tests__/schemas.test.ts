import { describe, it, expect } from 'vitest'

// ================================================================
// Runtime structural validators for ClientGameState
// (Zod is not installed -- plain TypeScript runtime checks instead)
// ================================================================

interface ValidationResult {
  ok: boolean
  errors: string[]
}

function validateField(obj: unknown, path: string): string[] {
  const errors: string[] = []
  if (obj === null || typeof obj !== 'object') {
    errors.push(`${path}: expected object, got ${typeof obj}`)
    return errors
  }
  const f = obj as Record<string, unknown>
  for (const key of ['frontend', 'backend', 'support']) {
    if (!Array.isArray(f[key])) {
      errors.push(`${path}.${key}: expected array, got ${typeof f[key]}`)
    }
  }
  return errors
}

function validateAvailableAction(action: unknown, path: string): string[] {
  const errors: string[] = []
  if (action === null || typeof action !== 'object') {
    errors.push(`${path}: expected object, got ${typeof action}`)
    return errors
  }
  const a = action as Record<string, unknown>
  if (typeof a.type !== 'string') {
    errors.push(`${path}.type: expected string, got ${typeof a.type}`)
  }
  return errors
}

function validatePlayerView(obj: unknown, path: string): string[] {
  const errors: string[] = []
  if (obj === null || typeof obj !== 'object') {
    errors.push(`${path}: expected object, got ${typeof obj}`)
    return errors
  }
  const p = obj as Record<string, unknown>
  const requiredNumbers = ['playerNum', 'budget', 'insightPool', 'timeBank', 'repoCount', 'trashCount']
  for (const key of requiredNumbers) {
    if (typeof p[key] !== 'number') {
      errors.push(`${path}.${key}: expected number, got ${typeof p[key]}`)
    }
  }
  errors.push(...validateField(p.field, `${path}.field`))
  if (!Array.isArray(p.hand)) {
    errors.push(`${path}.hand: expected array, got ${typeof p.hand}`)
  }
  // availableActions is optional
  if (p.availableActions !== undefined) {
    if (!Array.isArray(p.availableActions)) {
      errors.push(`${path}.availableActions: expected array, got ${typeof p.availableActions}`)
    } else {
      (p.availableActions as unknown[]).forEach((a, i) => {
        errors.push(...validateAvailableAction(a, `${path}.availableActions[${i}]`))
      })
    }
  }
  return errors
}

function validateOpponentView(obj: unknown, path: string): string[] {
  const errors: string[] = []
  if (obj === null || typeof obj !== 'object') {
    errors.push(`${path}: expected object, got ${typeof obj}`)
    return errors
  }
  const o = obj as Record<string, unknown>
  const requiredNumbers = ['playerNum', 'budget', 'insightPool', 'timeBank', 'handCount', 'repoCount', 'trashCount']
  for (const key of requiredNumbers) {
    if (typeof o[key] !== 'number') {
      errors.push(`${path}.${key}: expected number, got ${typeof o[key]}`)
    }
  }
  errors.push(...validateField(o.field, `${path}.field`))
  return errors
}

/**
 * Validates that a payload matches the ClientGameState shape at runtime.
 * Returns a list of structural errors (empty = valid).
 */
function validateClientGameState(obj: unknown): ValidationResult {
  const errors: string[] = []

  if (obj === null || typeof obj !== 'object') {
    return { ok: false, errors: ['root: expected object'] }
  }

  const s = obj as Record<string, unknown>

  // Top-level required fields
  if (typeof s.gameID !== 'string') errors.push('gameID: expected string')
  if (typeof s.currentTurn !== 'number') errors.push('currentTurn: expected number')
  if (typeof s.currentPhase !== 'string') errors.push('currentPhase: expected string')
  if (typeof s.activePlayer !== 'number') errors.push('activePlayer: expected number')
  if (typeof s.isMyTurn !== 'boolean') errors.push('isMyTurn: expected boolean')

  // availableActions must NOT be at top level
  if ('availableActions' in s) {
    errors.push('availableActions: must not exist at top level (should be inside myView)')
  }

  // myView (PlayerView)
  if (s.myView === undefined || s.myView === null) {
    errors.push('myView: required field is missing')
  } else {
    errors.push(...validatePlayerView(s.myView, 'myView'))
  }

  // oppView (OpponentView)
  if (s.oppView === undefined || s.oppView === null) {
    errors.push('oppView: required field is missing')
  } else {
    errors.push(...validateOpponentView(s.oppView, 'oppView'))
  }

  return { ok: errors.length === 0, errors }
}

// ================================================================
// Tests
// ================================================================

const VALID_PAYLOAD = {
  gameID: 'g1',
  currentTurn: 3,
  currentPhase: 'main',
  activePlayer: 1,
  isMyTurn: true,
  myView: {
    playerNum: 1,
    budget: 5000,
    insightPool: 0,
    timeBank: 480,
    field: { frontend: [null, null, null], backend: [null, null, null], support: [null, null, null] },
    hand: [{ instanceID: 'h1', cardID: 'SH-0001', artNo: 0 }],
    repoCount: 25,
    trashCount: 0,
    availableActions: [
      { type: 'play_card', handInstanceID: 'h1', cardID: 'SH-0001', validZones: ['frontend_0', 'backend_0'], cost: 400 },
    ],
  },
  oppView: {
    playerNum: 2,
    budget: 5000,
    insightPool: 0,
    timeBank: 480,
    field: { frontend: [null, null, null], backend: [null, null, null], support: [null, null, null] },
    handCount: 5,
    repoCount: 25,
    trashCount: 0,
  },
}

describe('ClientGameState structural validation', () => {
  it('accepts a valid server payload', () => {
    const result = validateClientGameState(VALID_PAYLOAD)
    expect(result.ok).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('accepts payload without availableActions (not active player)', () => {
    const payload = {
      ...VALID_PAYLOAD,
      isMyTurn: false,
      myView: {
        ...VALID_PAYLOAD.myView,
        availableActions: undefined,
      },
    }
    // Remove the key entirely (undefined won't trigger "in" check)
    const cleaned = JSON.parse(JSON.stringify(payload))
    const result = validateClientGameState(cleaned)
    expect(result.ok).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('rejects payload with availableActions at top level (old format)', () => {
    const badPayload = {
      ...VALID_PAYLOAD,
      availableActions: [{ type: 'play_card' }],
    }
    const result = validateClientGameState(badPayload)
    expect(result.ok).toBe(false)
    expect(result.errors).toContain('availableActions: must not exist at top level (should be inside myView)')
  })

  it('rejects payload with missing myView field', () => {
    const { myView: _myView, ...rest } = VALID_PAYLOAD
    const result = validateClientGameState(rest)
    expect(result.ok).toBe(false)
    expect(result.errors).toContain('myView: required field is missing')
  })

  it('rejects payload with missing oppView field', () => {
    const { oppView: _oppView, ...rest } = VALID_PAYLOAD
    const result = validateClientGameState(rest)
    expect(result.ok).toBe(false)
    expect(result.errors).toContain('oppView: required field is missing')
  })

  it('accepts validZones with bare zone names (string[] is not further constrained)', () => {
    const payload = {
      ...VALID_PAYLOAD,
      myView: {
        ...VALID_PAYLOAD.myView,
        availableActions: [
          { type: 'play_card', handInstanceID: 'h1', cardID: 'SH-0001', validZones: ['frontend'], cost: 400 },
        ],
      },
    }
    const result = validateClientGameState(payload)
    expect(result.ok).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('rejects non-object input', () => {
    expect(validateClientGameState(null).ok).toBe(false)
    expect(validateClientGameState('string').ok).toBe(false)
    expect(validateClientGameState(42).ok).toBe(false)
  })

  it('reports multiple errors at once', () => {
    const result = validateClientGameState({})
    expect(result.ok).toBe(false)
    // Should report errors for all missing top-level fields
    expect(result.errors.length).toBeGreaterThanOrEqual(5)
  })

  // --------------------------------------------------------
  // Phase validation
  // --------------------------------------------------------
  describe('phase validation', () => {
    const VALID_PHASES = ['draw', 'main', 'battle', 'end']

    for (const phase of VALID_PHASES) {
      it(`accepts '${phase}' as valid phase`, () => {
        const payload = { ...VALID_PAYLOAD, currentPhase: phase }
        const result = validateClientGameState(payload)
        expect(result.ok).toBe(true)
      })
    }

    it('accepts unknown phase strings (validation is structural, not semantic)', () => {
      const payload = { ...VALID_PAYLOAD, currentPhase: 'unknown_phase' }
      const result = validateClientGameState(payload)
      // Structural validator only checks type=string, not enum
      expect(result.ok).toBe(true)
    })
  })

  // --------------------------------------------------------
  // Turn boundary values
  // --------------------------------------------------------
  describe('turn boundary values', () => {
    it('accepts currentTurn=1 (first turn)', () => {
      const payload = { ...VALID_PAYLOAD, currentTurn: 1 }
      expect(validateClientGameState(payload).ok).toBe(true)
    })

    it('accepts currentTurn=30 (max turn)', () => {
      const payload = { ...VALID_PAYLOAD, currentTurn: 30 }
      expect(validateClientGameState(payload).ok).toBe(true)
    })

    it('rejects currentTurn as string', () => {
      const payload = { ...VALID_PAYLOAD, currentTurn: '3' }
      const result = validateClientGameState(payload)
      expect(result.ok).toBe(false)
      expect(result.errors).toContain('currentTurn: expected number')
    })
  })

  // --------------------------------------------------------
  // activePlayer values
  // --------------------------------------------------------
  describe('activePlayer boundary', () => {
    it('accepts activePlayer=1', () => {
      expect(validateClientGameState({ ...VALID_PAYLOAD, activePlayer: 1 }).ok).toBe(true)
    })

    it('accepts activePlayer=2', () => {
      expect(validateClientGameState({ ...VALID_PAYLOAD, activePlayer: 2 }).ok).toBe(true)
    })

    it('rejects activePlayer as string', () => {
      const result = validateClientGameState({ ...VALID_PAYLOAD, activePlayer: '1' })
      expect(result.ok).toBe(false)
    })
  })

  // --------------------------------------------------------
  // Budget boundary values
  // --------------------------------------------------------
  describe('budget boundary values', () => {
    it('accepts budget=0 (bankrupt)', () => {
      const payload = {
        ...VALID_PAYLOAD,
        myView: { ...VALID_PAYLOAD.myView, budget: 0 },
      }
      expect(validateClientGameState(payload).ok).toBe(true)
    })

    it('accepts initial budget=5000', () => {
      expect(validateClientGameState(VALID_PAYLOAD).ok).toBe(true) // already 5000
    })

    it('accepts large budget values', () => {
      const payload = {
        ...VALID_PAYLOAD,
        myView: { ...VALID_PAYLOAD.myView, budget: 99999 },
      }
      expect(validateClientGameState(payload).ok).toBe(true)
    })
  })

  // --------------------------------------------------------
  // Field structure: slots count
  // --------------------------------------------------------
  describe('field slot structure', () => {
    it('accepts exactly 3 slots per zone', () => {
      expect(validateClientGameState(VALID_PAYLOAD).ok).toBe(true)
    })

    it('accepts field with occupied resource slots', () => {
      const resource = {
        instanceID: 'f0',
        cardID: 'SH-0101',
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
      }
      const payload = {
        ...VALID_PAYLOAD,
        myView: {
          ...VALID_PAYLOAD.myView,
          field: {
            frontend: [resource, null, null],
            backend: [null, null, null],
            support: [null, null, null],
          },
        },
      }
      expect(validateClientGameState(payload).ok).toBe(true)
    })

    it('rejects field with missing frontend', () => {
      const payload = {
        ...VALID_PAYLOAD,
        myView: {
          ...VALID_PAYLOAD.myView,
          field: {
            backend: [null, null, null],
            support: [null, null, null],
          },
        },
      }
      const result = validateClientGameState(payload)
      expect(result.ok).toBe(false)
      expect(result.errors.some((e) => e.includes('frontend'))).toBe(true)
    })
  })

  // --------------------------------------------------------
  // availableActions type variants
  // --------------------------------------------------------
  describe('availableActions type variants', () => {
    const ALL_ACTION_TYPES = [
      { type: 'play_card', handInstanceID: 'h1', cardID: 'SH-0001' },
      { type: 'attack', sourceInstanceID: 'f0', validTargets: ['of0'] },
      { type: 'scale_up', sourceInstanceID: 'f0', targetRank: 'medium', needsFamily: false },
      { type: 'monetize', sourceInstanceID: 'b0', remainingCapacity: 500 },
      { type: 'use_effect', sourceInstanceID: 's0', effectTargetType: 'none', requiredCount: 0 },
      { type: 'set_reactive', sourceInstanceID: 's1' },
      { type: 'discard_hand', handInstanceID: 'h7' },
    ]

    it('accepts all action types together', () => {
      const payload = {
        ...VALID_PAYLOAD,
        myView: { ...VALID_PAYLOAD.myView, availableActions: ALL_ACTION_TYPES },
      }
      expect(validateClientGameState(payload).ok).toBe(true)
    })

    for (const action of ALL_ACTION_TYPES) {
      it(`accepts single ${action.type} action`, () => {
        const payload = {
          ...VALID_PAYLOAD,
          myView: { ...VALID_PAYLOAD.myView, availableActions: [action] },
        }
        expect(validateClientGameState(payload).ok).toBe(true)
      })
    }

    it('rejects action without type field', () => {
      const payload = {
        ...VALID_PAYLOAD,
        myView: {
          ...VALID_PAYLOAD.myView,
          availableActions: [{ handInstanceID: 'h1' }],
        },
      }
      const result = validateClientGameState(payload)
      expect(result.ok).toBe(false)
      expect(result.errors.some((e) => e.includes('type'))).toBe(true)
    })

    it('accepts empty availableActions array', () => {
      const payload = {
        ...VALID_PAYLOAD,
        myView: { ...VALID_PAYLOAD.myView, availableActions: [] },
      }
      expect(validateClientGameState(payload).ok).toBe(true)
    })
  })

  // --------------------------------------------------------
  // Opponent view: handCount vs hand
  // --------------------------------------------------------
  describe('opponent information hiding', () => {
    it('opponent has handCount (number), not hand (array)', () => {
      const result = validateClientGameState(VALID_PAYLOAD)
      expect(result.ok).toBe(true)
      // Verify opponent structure uses handCount
      expect(VALID_PAYLOAD.oppView.handCount).toBe(5)
      expect((VALID_PAYLOAD.oppView as Record<string, unknown>).hand).toBeUndefined()
    })
  })

  // --------------------------------------------------------
  // isMyTurn boolean
  // --------------------------------------------------------
  describe('isMyTurn validation', () => {
    it('accepts isMyTurn=true', () => {
      expect(validateClientGameState({ ...VALID_PAYLOAD, isMyTurn: true }).ok).toBe(true)
    })

    it('accepts isMyTurn=false', () => {
      expect(validateClientGameState({ ...VALID_PAYLOAD, isMyTurn: false }).ok).toBe(true)
    })

    it('rejects isMyTurn as number', () => {
      const result = validateClientGameState({ ...VALID_PAYLOAD, isMyTurn: 1 })
      expect(result.ok).toBe(false)
      expect(result.errors).toContain('isMyTurn: expected boolean')
    })
  })
})
