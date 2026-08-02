import { describe, it, expect } from 'vitest'
import { getBattleOutcome } from '../battleOutcome'

describe('バトル結果の判定', () => {
  it.each([
    { winningPlayerNum: 1, myPlayerNum: 1, expected: 'victory' },
    { winningPlayerNum: 2, myPlayerNum: 2, expected: 'victory' },
    { winningPlayerNum: 2, myPlayerNum: 1, expected: 'defeat' },
    { winningPlayerNum: 1, myPlayerNum: 2, expected: 'defeat' },
    { winningPlayerNum: 0, myPlayerNum: 1, expected: 'draw' },
    { winningPlayerNum: 0, myPlayerNum: 2, expected: 'draw' },
    { winningPlayerNum: 0, myPlayerNum: 0, expected: 'draw' },
  ] as const)(
    '勝者プレイヤー番号が $winningPlayerNum、自分のプレイヤー番号が $myPlayerNum のとき、$expected になる',
    ({ winningPlayerNum, myPlayerNum, expected }) => {
      expect(getBattleOutcome(winningPlayerNum, myPlayerNum)).toBe(expected)
    },
  )

  it('未知の勝者プレイヤー番号 3 のとき、勝敗を判定できずエラーになる', () => {
    expect(() => getBattleOutcome(3, 1)).toThrow(/unknown winning_player_num: 3/)
  })

  it.each([
    { myPlayerNum: 0 },
    { myPlayerNum: 3 },
  ])('勝者がいるのに自分のプレイヤー番号が $myPlayerNum のとき、勝敗を判定できずエラーになる', ({ myPlayerNum }) => {
    expect(() => getBattleOutcome(1, myPlayerNum)).toThrow(/unknown my player_num/)
  })
})
