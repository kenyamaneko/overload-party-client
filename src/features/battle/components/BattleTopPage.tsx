import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BackButton } from '@/components/BackButton'
import { useBattleStore } from '@/stores/battleStore'
import { Button } from '@/components'
import { ModeSelectCard } from './ModeSelectCard'
import type { BattleMode } from '@/stores/battleStore'

const modes = [
  { mode: 'pvp' as BattleMode, key: 'pvp', icon: '⚔' },
  { mode: 'npc' as BattleMode, key: 'npc', icon: '🤖' },
  { mode: 'spectate' as BattleMode, key: 'spectate', icon: '👁' },
] as const

export function BattleTopPage() {
  const { t } = useTranslation('battle')
  const navigate = useNavigate()
  const selectedMode = useBattleStore((s) => s.selectedMode)
  const setSelectedMode = useBattleStore((s) => s.setSelectedMode)

  function handleNext() {
    if (!selectedMode) return
    if (selectedMode === 'spectate') {
      navigate('/spectate')
      return
    }
    navigate('/battle/deck-select')
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div className="mb-1.5">
        <BackButton />
      </div>
      <h1 className="text-lg font-bold text-op-primary pt-2">{t('pageTitle')}</h1>
      <p className="text-sm text-op-text/50">{t('selectMode')}</p>

      <div className="space-y-3">
        {modes.map((m) => (
          <ModeSelectCard
            key={m.mode}
            mode={m.mode}
            title={t(`modes.${m.key}.title`)}
            description={t(`modes.${m.key}.description`)}
            icon={m.icon}
            isSelected={selectedMode === m.mode}
            onSelect={setSelectedMode}
          />
        ))}
      </div>

      <div className="pt-4">
        <Button
          className="w-full"
          disabled={!selectedMode}
          onClick={handleNext}
        >
          {selectedMode === 'spectate' ? t('watchMatch') : t('selectDeck')}
        </Button>
      </div>
    </div>
  )
}
