import type { Restriction } from '@kenyamaneko/overload-party-game-design-constants'

/** Returns the maximum number of copies allowed in a deck for a given restriction. */
export function restrictionCopyCount(restriction: Restriction): number {
  switch (restriction) {
    case 'forbidden':
      return 0
    case 'limited':
      return 1
    case 'semi_limited':
      return 2
    case 'unlimited':
      return 3
    default:
      return 3
  }
}
