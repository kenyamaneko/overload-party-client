import { useTranslation } from 'react-i18next'
import { useDeckValidation } from '../hooks/useDeckValidation'

interface DeckValidationProps {
  cards: string[]
}

/** DeckValidation はデッキのバリデーション状態を表示します */
export function DeckValidation({ cards }: DeckValidationProps) {
  const { t } = useTranslation('card')
  const { isValid, errors } = useDeckValidation(cards)

  if (isValid) {
    return (
      <div className="text-xs text-op-success py-1">
        {t('deck.deckValid')}
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {errors.map((err, i) => (
        <div key={i} className="text-xs text-op-error py-0.5">
          {err}
        </div>
      ))}
    </div>
  )
}
