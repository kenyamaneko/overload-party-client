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

describe('ゾーンスロットの取得', () => {
  describe('プレイヤー自身のフィールド (Field) の場合', () => {
    const field: Field = {
      frontend: [makeResource('f0'), makeResource('f1')],
      backend: [makeResource('b1')],
      support: [makeSupport('s0')],
    }

    it.each([
      { zone: 'frontend', expectedIds: ['f0', 'f1'] },
      { zone: 'backend', expectedIds: ['b1'] },
      { zone: 'support', expectedIds: ['s0'] },
    ])('ゾーン $zone を指定すると、そのゾーンの instanceID 一覧 $expectedIds を順序どおり返す', ({ zone, expectedIds }) => {
      const slots = getZoneSlots(field, zone)
      expect(slots.map((s) => s?.instanceID)).toEqual(expectedIds)
    })
  })

  describe('対戦相手のフィールド (OpponentField) の場合', () => {
    const field: OpponentField = {
      frontend: [makeResource('of0')],
      backend: [makeResource('ob2')],
      support: [makeHiddenSupport('os0')],
    }

    it.each([
      { zone: 'frontend', expectedIds: ['of0'] },
      { zone: 'backend', expectedIds: ['ob2'] },
      { zone: 'support', expectedIds: ['os0'] },
    ])('ゾーン $zone を指定すると、そのゾーンの instanceID 一覧 $expectedIds を返す', ({ zone, expectedIds }) => {
      const slots = getZoneSlots(field, zone)
      expect(slots.map((s) => s?.instanceID)).toEqual(expectedIds)
    })
  })

  describe('未知のゾーン名の場合', () => {
    const field: Field = {
      frontend: [makeResource('f0')],
      backend: [],
      support: [],
    }

    it.each([
      { zone: 'unknown' },
      { zone: '' },
      // ゾーン名は case-sensitive で照合されるため、大文字始まり・区切り違いは一致しない
      { zone: 'Frontend' },
      { zone: 'front_end' },
    ])('未知のゾーン名 $zone を指定すると、空配列を返す', ({ zone }) => {
      expect(getZoneSlots(field, zone)).toEqual([])
    })
  })

  describe('全ゾーンが空の場合', () => {
    const field: Field = {
      frontend: [],
      backend: [],
      support: [],
    }

    it.each(['frontend', 'backend', 'support'])('ゾーン %s は空配列を返す', (zone) => {
      expect(getZoneSlots(field, zone)).toHaveLength(0)
    })
  })

  describe('各ゾーンが3枚ずつ埋まっている場合', () => {
    const field: Field = {
      frontend: [makeResource('f0'), makeResource('f1'), makeResource('f2')],
      backend: [makeResource('b0'), makeResource('b1'), makeResource('b2')],
      support: [makeSupport('s0'), makeSupport('s1'), makeSupport('s2')],
    }

    it.each(['frontend', 'backend', 'support'])('ゾーン %s の全スロットが非 null で返る', (zone) => {
      const slots = getZoneSlots(field, zone)
      expect(slots.every((s) => s !== null)).toBe(true)
    })
  })

  it.each(['frontend', 'backend', 'support'] as const)('ゾーン %s を指定すると、フィールドのプロパティと同一の配列参照を返す (コピーしない)', (zone) => {
    const field: Field = {
      frontend: [makeResource('f0')],
      backend: [],
      support: [],
    }
    expect(getZoneSlots(field, zone)).toBe(field[zone])
  })
})
