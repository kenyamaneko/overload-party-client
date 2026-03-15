import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useBattleStore } from '@/stores/battleStore'
import { SELECTABLE_FACTION_LIST } from '@/lib/factions'
import { FactionCard } from '@/features/navigation/components/FactionCard'
import { Button } from '@/components'
import { ConnectingDialog } from '@/components/ConnectingDialog'
import { useNpcBattleStart } from '../hooks/useNpcBattleStart'

export function NpcFactionSelectPage() {
  const { t } = useTranslation('battle')
  const navigate = useNavigate()
  const selectedNpcFaction = useBattleStore((s) => s.selectedNpcFaction)
  const setSelectedNpcFaction = useBattleStore((s) => s.setSelectedNpcFaction)
  const { isStarting, start, cancel } = useNpcBattleStart()

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => navigate('/battle/deck-select')}
          className="text-op-text/50 text-sm hover:text-op-text transition-colors"
        >
          &larr;
        </button>
        <h1 className="text-lg font-bold text-op-primary">{t('npcFactionSelect.pageTitle')}</h1>
        <span className="text-xs text-op-text/40 ml-auto">NPC</span>
      </div>

      <p className="text-sm text-op-text/50">{t('npcFactionSelect.instruction')}</p>

      <div className="grid grid-cols-2 gap-3">
        {SELECTABLE_FACTION_LIST.map((f) => (
          <FactionCard
            key={f.id}
            id={f.id}
            name={f.name}
            description={t('navigation:factionSelect.factionDescription.' + f.id)}
            color={f.color}
            isSelected={selectedNpcFaction === f.id}
            onClick={() => setSelectedNpcFaction(f.id)}
          />
        ))}
      </div>

      <div className="pt-4">
        <Button
          className="w-full"
          disabled={!selectedNpcFaction || isStarting}
          isLoading={isStarting}
          onClick={start}
        >
          {t('npcFactionSelect.startBattle')}
        </Button>
      </div>

      <ConnectingDialog open={isStarting} onCancel={cancel} />
    </div>
  )
}
