import { RESTRICTION_COPY_COUNT, type Restriction } from '@kenyamaneko/overload-party-game-design-constants'

/**
 * getRestrictionCopyCount は制限区分に対するデッキ投入上限枚数を返します
 * @param restriction 制限区分
 * @returns デッキ投入上限枚数
 */
export function getRestrictionCopyCount(restriction: Restriction): number {
  switch (restriction) {
    case 'unlimited':
      return RESTRICTION_COPY_COUNT.unlimited
    case 'limited':
      return RESTRICTION_COPY_COUNT.limited
    case 'semi_limited':
      return RESTRICTION_COPY_COUNT.semi_limited
    case 'forbidden':
      return RESTRICTION_COPY_COUNT.forbidden
  }
  // Restriction union の網羅性が崩れたら compile error。
  // cast 経由で union 外の値が runtime に届いた場合は throw で停止する (silent な
  // unlimited フォールバックを禁止)。
  const _exhaustive: never = restriction
  throw new Error(`unknown restriction: ${String(_exhaustive)}`)
}
