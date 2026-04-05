import { describe, it, expect } from 'vitest'
import { getZoneSlots } from '../fieldUtils'
import type { Field, OpponentField, DeployedResource, DeployedSupport, HiddenDeployedSupport } from '@/types/game'

function makeResource(id: string): DeployedResource {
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
  }
}

function makeSupport(id: string): DeployedSupport {
  return { instanceID: id, cardID: 'TEST-0300', artNo: 0, faceUp: false, deployOrder: 1, effectUsedThisTurn: false, deployingTurnsLeft: 0, effectUsedThisGame: false }
}

function makeHiddenSupport(id: string): HiddenDeployedSupport {
  return { instanceID: id, cardID: 'TEST-0300', artNo: 0, faceDown: true, peeked: false }
}

describe('getZoneSlots', () => {
  // --------------------------------------------------------
  // Player field (Field)
  // --------------------------------------------------------
  describe('with player Field', () => {
    const field: Field = {
      frontend: [makeResource('f0'), makeResource('f1'), null],
      backend: [null, makeResource('b1'), null],
      support: [makeSupport('s0'), null, null],
    }

    it('returns frontend slots for "frontend"', () => {
      const slots = getZoneSlots(field, 'frontend')
      expect(slots).toHaveLength(3)
      expect(slots[0]?.instanceID).toBe('f0')
      expect(slots[1]?.instanceID).toBe('f1')
      expect(slots[2]).toBeNull()
    })

    it('returns backend slots for "backend"', () => {
      const slots = getZoneSlots(field, 'backend')
      expect(slots).toHaveLength(3)
      expect(slots[0]).toBeNull()
      expect(slots[1]?.instanceID).toBe('b1')
    })

    it('returns support slots for "support"', () => {
      const slots = getZoneSlots(field, 'support')
      expect(slots).toHaveLength(3)
      expect(slots[0]?.instanceID).toBe('s0')
    })
  })

  // --------------------------------------------------------
  // Opponent field (OpponentField)
  // --------------------------------------------------------
  describe('with OpponentField', () => {
    const field: OpponentField = {
      frontend: [makeResource('of0'), null, null],
      backend: [null, null, makeResource('ob2')],
      support: [makeHiddenSupport('os0'), null, null],
    }

    it('returns frontend slots', () => {
      const slots = getZoneSlots(field, 'frontend')
      expect(slots[0]?.instanceID).toBe('of0')
      expect(slots[1]).toBeNull()
    })

    it('returns backend slots', () => {
      const slots = getZoneSlots(field, 'backend')
      expect(slots[2]?.instanceID).toBe('ob2')
    })

    it('returns support slots with HiddenDeployedSupport', () => {
      const slots = getZoneSlots(field, 'support')
      expect(slots[0]?.instanceID).toBe('os0')
    })
  })

  // --------------------------------------------------------
  // Unknown zone (boundary)
  // --------------------------------------------------------
  describe('unknown zone', () => {
    const field: Field = {
      frontend: [makeResource('f0'), null, null],
      backend: [null, null, null],
      support: [null, null, null],
    }

    it('returns empty array for unknown zone name', () => {
      expect(getZoneSlots(field, 'unknown')).toEqual([])
    })

    it('returns empty array for empty string', () => {
      expect(getZoneSlots(field, '')).toEqual([])
    })

    it('returns empty array for typo zone name', () => {
      expect(getZoneSlots(field, 'Frontend')).toEqual([]) // case-sensitive
      expect(getZoneSlots(field, 'front_end')).toEqual([])
    })
  })

  // --------------------------------------------------------
  // Empty field (all null)
  // --------------------------------------------------------
  describe('empty field', () => {
    const field: Field = {
      frontend: [null, null, null],
      backend: [null, null, null],
      support: [null, null, null],
    }

    it('returns 3-element array of nulls for each zone', () => {
      for (const zone of ['frontend', 'backend', 'support']) {
        const slots = getZoneSlots(field, zone)
        expect(slots).toHaveLength(3)
        expect(slots.every((s) => s === null)).toBe(true)
      }
    })
  })

  // --------------------------------------------------------
  // Full field (all slots occupied)
  // --------------------------------------------------------
  describe('fully occupied field', () => {
    const field: Field = {
      frontend: [makeResource('f0'), makeResource('f1'), makeResource('f2')],
      backend: [makeResource('b0'), makeResource('b1'), makeResource('b2')],
      support: [makeSupport('s0'), makeSupport('s1'), makeSupport('s2')],
    }

    it('returns all 3 occupied slots per zone', () => {
      const frontSlots = getZoneSlots(field, 'frontend')
      expect(frontSlots.every((s) => s !== null)).toBe(true)

      const backSlots = getZoneSlots(field, 'backend')
      expect(backSlots.every((s) => s !== null)).toBe(true)

      const supSlots = getZoneSlots(field, 'support')
      expect(supSlots.every((s) => s !== null)).toBe(true)
    })
  })

  // --------------------------------------------------------
  // Returns reference (not copy)
  // --------------------------------------------------------
  it('returns the same array reference as field property', () => {
    const field: Field = {
      frontend: [makeResource('f0'), null, null],
      backend: [null, null, null],
      support: [null, null, null],
    }

    expect(getZoneSlots(field, 'frontend')).toBe(field.frontend)
    expect(getZoneSlots(field, 'backend')).toBe(field.backend)
    expect(getZoneSlots(field, 'support')).toBe(field.support)
  })
})
