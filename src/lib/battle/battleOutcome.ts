/** NO_WINNER_PLAYER_NUM は勝者がいないバトル結果を表す winning_player_num の値 */
export const NO_WINNER_PLAYER_NUM = 0

/** BattleOutcome は自分視点で見たバトル結果 */
export type BattleOutcome = 'victory' | 'defeat' | 'draw'

/**
 * winning_player_num から自分視点のバトル結果を判定する。
 * @param winningPlayerNum サーバーが返す勝者のプレイヤー番号。勝者がいないバトルは NO_WINNER_PLAYER_NUM。
 */
export function getBattleOutcome(winningPlayerNum: number, myPlayerNum: number): BattleOutcome {
  if (winningPlayerNum === NO_WINNER_PLAYER_NUM) {
    return 'draw'
  }
  return winningPlayerNum === myPlayerNum ? 'victory' : 'defeat'
}
