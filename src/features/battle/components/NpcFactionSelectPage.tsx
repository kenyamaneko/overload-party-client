import { useNavigate } from 'react-router-dom'
import { useBattleStore } from '@/stores/battleStore'
import { Button } from '@/components'
import { SectionLabel } from '@/components/SectionLabel'
import { ConnectingDialog } from '@/components/ConnectingDialog'
import { useNpcBattleStart } from '../hooks/useNpcBattleStart'
import type { FactionId } from '@kenyamaneko/overload-party-gamedata/constants'

/** Faction display for battle screens — accent colors differ from global theme */
const BATTLE_FACTIONS: { id: FactionId; name: string; color: string; npcs: { id: string; name: string; difficulty: string }[] }[] = [
  { id: 'SHE',    name: 'SHE',        color: '#ff9100', npcs: [{ id: 'she-easy', name: '研修中配達員', difficulty: 'EASY' }] },
  { id: 'Tenki',  name: '天気使い',    color: '#22d3ee', npcs: [{ id: 'tenki-easy', name: '見習い天候士', difficulty: 'EASY' }] },
  { id: 'Sugar',  name: 'しゅがーらぼ', color: '#4ade80', npcs: [{ id: 'sugar-easy', name: '新任研究員', difficulty: 'EASY' }] },
  { id: 'Tuners', name: '調律部',      color: '#e07088', npcs: [{ id: 'tuners-easy', name: '駆け出しチューナー', difficulty: 'EASY' }] },
]

export function NpcFactionSelectPage() {
  const navigate = useNavigate()
  const selectedNpcFaction = useBattleStore((s) => s.selectedNpcFaction)
  const setSelectedNpcFaction = useBattleStore((s) => s.setSelectedNpcFaction)
  const { isStarting, start, cancel } = useNpcBattleStart()

  function selectOpponent(factionId: FactionId) {
    setSelectedNpcFaction(factionId)
  }

  return (
    <div className="op-battle-content">
      {/* Header */}
      <div className="op-page-header" style={{ marginBottom: 12 }}>
        <button className="op-back-btn" onClick={() => navigate('/battle/deck-select')}>
          <svg width="6" height="8" viewBox="0 0 6 8" fill="none">
            <path d="M5 1L1 4L5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          DECK
        </button>
        <span className="op-page-title">OPPONENT</span>
        <div className="op-header-spacer-lg" />
      </div>

      <SectionLabel>対戦相手を選択</SectionLabel>

      {/* Opponent list */}
      <div className="flex-1 flex flex-col gap-2.5 overflow-y-auto mb-3">
        {BATTLE_FACTIONS.map((faction) => (
          <div key={faction.id}>
            {/* Faction header */}
            <div className="op-faction-header" style={{ color: faction.color }}>
              <div className="op-faction-bar" style={{ background: faction.color }} />
              {faction.name}
              <div className="op-faction-line" style={{ background: faction.color }} />
            </div>

            {/* NPC buttons */}
            {faction.npcs.map((npc) => {
              const isSelected = selectedNpcFaction === faction.id
              return (
                <button
                  key={npc.id}
                  onClick={() => selectOpponent(faction.id)}
                  className={`op-panel op-select-item ${isSelected ? 'is-selected' : ''}`}
                >
                  <span className="op-opponent-name">{npc.name}</span>
                  <span
                    className="op-badge clip-xs"
                    style={{
                      background: `color-mix(in srgb, ${faction.color} 12%, transparent)`,
                      color: faction.color,
                      borderColor: `color-mix(in srgb, ${faction.color} 28%, transparent)`,
                    }}
                  >
                    {npc.difficulty}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {/* Confirm */}
      <Button
        variant="primary"
        size="lg"
        wide
        disabled={!selectedNpcFaction || isStarting}
        isLoading={isStarting}
        onClick={start}
      >
        バトル開始
      </Button>

      <ConnectingDialog open={isStarting} onCancel={cancel} />
    </div>
  )
}
