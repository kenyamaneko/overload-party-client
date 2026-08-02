/**
 * 網羅したはずのユニオンに想定外の値が届いたことを例外として通知する。
 * @param value 網羅済みなら到達しないため never 型になる値
 * @param subject 例外メッセージに含める判別対象の名前
 */
export function assertNever(value: never, subject: string): never {
  throw new Error(`unknown ${subject}: ${JSON.stringify(value)}`)
}
