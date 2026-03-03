import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useBattleStore } from '@/stores/battleStore'
import { useGameStore } from '@/stores/gameStore'
import { wsClient } from '@/lib/ws'
import type { WSEnvelope } from '@/types/ws'
import { SELECTABLE_FACTION_LIST } from '@/lib/factions'
import { FactionCard } from '@/features/navigation/components/FactionCard'
import { Button } from '@/components'

export function NpcFactionSelectPage() {
  const { t } = useTranslation('battle')
  const navigate = useNavigate()
  const selectedDeckId = useBattleStore((s) => s.selectedDeckId)
  const selectedNpcFaction = useBattleStore((s) => s.selectedNpcFaction)
  const setSelectedNpcFaction = useBattleStore((s) => s.setSelectedNpcFaction)
  const currentGameId = useGameStore((s) => s.currentGameId)
  const [isStarting, setIsStarting] = useState(false)
  const waitingForGame = useRef(false)

  // Navigate when npc_battle_created sets currentGameId
  useEffect(() => {
    if (waitingForGame.current && currentGameId) {
      waitingForGame.current = false
      setIsStarting(false)
      navigate(`/battle/${currentGameId}`)
    }
  }, [currentGameId, navigate])

  // Reset loading state on WS error
  useEffect(() => {
    const handler = (envelope: WSEnvelope) => {
      if (waitingForGame.current && envelope.type === 'error') {
        waitingForGame.current = false
        setIsStarting(false)
      }
    }
    wsClient.on('message', handler)
    return () => wsClient.off('message', handler)
  }, [])

  function handleStart() {
    if (!selectedDeckId || !selectedNpcFaction) return

    waitingForGame.current = true
    setIsStarting(true)
    wsClient.sendNPCBattleStart(selectedDeckId, selectedNpcFaction)
  }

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
          onClick={handleStart}
        >
          {t('npcFactionSelect.startBattle')}
        </Button>
      </div>
    </div>
  )
}
