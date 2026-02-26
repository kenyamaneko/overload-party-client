import { useNavigate } from 'react-router-dom'
import { useBattleStore } from '@/stores/battleStore'
import { Button } from '@/components'
import { ModeSelectCard } from './ModeSelectCard'
import type { BattleMode } from '@/stores/battleStore'

const modes = [
  { mode: 'pvp' as BattleMode, title: 'PvP Match', description: 'Battle against another player online', icon: '⚔' },
  { mode: 'npc' as BattleMode, title: 'NPC Battle', description: 'Practice against AI opponent', icon: '🤖' },
  { mode: 'spectate' as BattleMode, title: 'Spectate', description: 'Watch ongoing matches', icon: '👁' },
] as const

export function BattleTopPage() {
  const navigate = useNavigate()
  const selectedMode = useBattleStore((s) => s.selectedMode)
  const setSelectedMode = useBattleStore((s) => s.setSelectedMode)

  function handleNext() {
    if (!selectedMode) return
    if (selectedMode === 'spectate') {
      // TODO: spectate flow
      return
    }
    navigate('/battle/deck-select')
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <h1 className="text-lg font-bold text-op-primary pt-2">Battle</h1>
      <p className="text-sm text-op-text/50">Select your battle mode</p>

      <div className="space-y-3">
        {modes.map((m) => (
          <ModeSelectCard
            key={m.mode}
            mode={m.mode}
            title={m.title}
            description={m.description}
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
          {selectedMode === 'spectate' ? 'Watch Match' : 'Select Deck'}
        </Button>
      </div>
    </div>
  )
}
