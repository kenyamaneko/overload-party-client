import { useMemo } from 'react'
import { useCardStore } from '@/stores/cardStore'
import { INITIAL_VALUES, restrictionCopyCount, type Restriction } from '@/generated/constants'

interface ValidationResult {
  isValid: boolean
  errors: string[]
}

export function useDeckValidation(cards: number[]): ValidationResult {
  const allCards = useCardStore((s) => s.allCards)
  const ownedCount = useCardStore((s) => s.ownedCount)

  return useMemo(() => {
    const errors: string[] = []

    // Size check
    if (cards.length !== INITIAL_VALUES.deckSize) {
      errors.push(`Deck must contain ${INITIAL_VALUES.deckSize} cards (currently ${cards.length})`)
    }

    // Count per card: based on restriction
    const countMap = new Map<number, number>()
    for (const no of cards) {
      countMap.set(no, (countMap.get(no) ?? 0) + 1)
    }

    for (const [cardNo, count] of countMap) {
      const def = allCards.find((c) => c.card_no === cardNo)
      if (!def) {
        errors.push(`Unknown card #${cardNo}`)
        continue
      }

      // Ownership check
      const owned = ownedCount(cardNo)
      if (count > owned) {
        errors.push(`${def.card_name}: you own ${owned} but deck has ${count}`)
      }

      // Restriction check
      const maxCopies = restrictionCopyCount(def.restriction as Restriction)
      if (count > maxCopies) {
        errors.push(`${def.card_name}: max ${maxCopies} copies (${def.restriction})`)
      }
    }

    return { isValid: errors.length === 0, errors }
  }, [cards, allCards, ownedCount])
}
