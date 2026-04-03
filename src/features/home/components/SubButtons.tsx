import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components'

const items = [
  { key: 'storyButton', to: '/scenarios' },
  { key: 'deckButton',  to: '/decks' },
  { key: 'shopButton',  to: '/shop' },
] as const

export function SubButtons() {
  const { t } = useTranslation('home')
  const navigate = useNavigate()

  return (
    <div className="flex gap-1.5">
      {items.map((item) => (
        <Button key={item.key} className="flex-1 op-btn-glow" onClick={() => navigate(item.to)}>
          {t(item.key)}
        </Button>
      ))}
    </div>
  )
}
