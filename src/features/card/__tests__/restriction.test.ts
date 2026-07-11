import { describe, it, expect } from 'vitest'
import { getRestrictionCopyCount } from '@/features/card/restriction'
import type { Restriction } from '@kenyamaneko/overload-party-game-design-constants'

describe('制限区分ごとのデッキ投入上限枚数の取得', () => {
  it("union 外の未知の制限区分 'ultra' を渡すと、unknown restriction エラーを throw する", () => {
    // 本関数の存在理由は SSoT の map lookup に「未知値で throw する」契約を被せること。
    // 呼び出し側に `card.restriction as Restriction` 等の cast 経由で union 外の値が
    // runtime に届きうるが、map の生 lookup だと silent に undefined を返してしまう
    // ため、ここで throw を契約として固定する (CLAUDE.md デフォルト値フォールバック禁止)。
    expect(() => getRestrictionCopyCount('ultra' as unknown as Restriction)).toThrow(
      /unknown restriction: ultra/,
    )
  })
})
