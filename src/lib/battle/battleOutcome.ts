/** NO_WINNER_PLAYER_NUM は勝者がいないバトル結果を表す winning_player_num の値 */
export const NO_WINNER_PLAYER_NUM = 0

const PLAYER_NUMS: readonly number[] = [1, 2]

/** BattleOutcome は自分視点で見たバトル結果 */
export type BattleOutcome = 'victory' | 'defeat' | 'draw'

/**
 * winning_player_num から自分視点のバトル結果を判定する。
 * @param winningPlayerNum サーバーが返す勝者のプレイヤー番号。勝者がいないバトルは NO_WINNER_PLAYER_NUM。
 * @param myPlayerNum 自分のプレイヤー番号。
 * @returns 自分視点のバトル結果。いずれかのプレイヤー番号が対戦を構成する番号でないときは例外を投げる。
 */
export function getBattleOutcome(winningPlayerNum: number, myPlayerNum: number): BattleOutcome {
  if (winningPlayerNum === NO_WINNER_PLAYER_NUM) {
    return 'draw'
  }
  if (!PLAYER_NUMS.includes(winningPlayerNum)) {
    throw new Error(`unknown winning_player_num: ${winningPlayerNum}`)
  }
  if (!PLAYER_NUMS.includes(myPlayerNum)) {
    throw new Error(`unknown my player_num: ${myPlayerNum}`)
  }
  return winningPlayerNum === myPlayerNum ? 'victory' : 'defeat'
}
