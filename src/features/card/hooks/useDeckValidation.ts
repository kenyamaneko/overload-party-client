import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useCardStore } from '@/stores/cardStore'
import { INITIAL_VALUES, restrictionCopyCount, type Restriction } from '@kenyamaneko/overload-party-generated/constants'

interface ValidationResult {
  isValid: boolean
  errors: string[]
}

export function useDeckValidation(cards: number[]): ValidationResult {
  const { t } = useTranslation('card')
  const ownedCards = useCardStore((s) => s.ownedCards)
  const ownedCount = useCardStore((s) => s.ownedCount)

  return useMemo(() => {
    const errors: string[] = []

    // Size check
    if (cards.length !== INITIAL_VALUES.deckSize) {
      errors.push(t('validation.sizeError', { required: INITIAL_VALUES.deckSize, current: cards.length }))
    }

    // Count per card: based on restriction
    const countMap = new Map<number, number>()
    for (const no of cards) {
      countMap.set(no, (countMap.get(no) ?? 0) + 1)
    }

    for (const [cardNo, count] of countMap) {
      const def = ownedCards.find((c) => c.card_no === cardNo)
      if (!def) {
        errors.push(t('validation.unknownCard', { cardNo }))
        continue
      }

      // Ownership check
      const owned = ownedCount(cardNo)
      if (count > owned) {
        errors.push(t('validation.ownershipError', { cardName: def.card_name, owned, count }))
      }

      // Restriction check
      const maxCopies = restrictionCopyCount(def.restriction as Restriction)
      if (count > maxCopies) {
        errors.push(t('validation.restrictionError', { cardName: def.card_name, max: maxCopies, restriction: def.restriction }))
      }
    }

    return { isValid: errors.length === 0, errors }
  }, [cards, ownedCards, ownedCount, t])
}
