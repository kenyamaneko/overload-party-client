import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBattleStore } from '@/stores/battleStore'
import { getFactionDisplay } from '@/lib/factions'
import { Button } from '@/components'
import { SectionLabel } from '@/components/SectionLabel'
import { ConnectingDialog } from '@/components/ConnectingDialog'
import { useNpcBattleStart } from '../hooks/useNpcBattleStart'
import type { NpcModelEntry as NpcModel } from '@kenyamaneko/overload-party-game-state'

/** Group NPC models by faction, preserving server order. */
function groupByFaction(models: NpcModel[]): { faction: string; models: NpcModel[] }[] {
  const groups: { faction: string; models: NpcModel[] }[] = []
  const seen = new Map<string, number>()
  for (const m of models) {
    const idx = seen.get(m.faction)
    if (idx !== undefined) {
      groups[idx]!.models.push(m)
    } else {
      seen.set(m.faction, groups.length)
      groups.push({ faction: m.faction, models: [m] })
    }
  }
  return groups
}

/** NpcFactionSelectPage は NPC 対戦時のファクション選択画面を表示します */
export function NpcFactionSelectPage() {
  const navigate = useNavigate()
  const selectedNpcModel = useBattleStore((s) => s.selectedNpcModel)
  const setSelectedNpcModel = useBattleStore((s) => s.setSelectedNpcModel)
  const npcModels = useBattleStore((s) => s.npcModels)
  const isNpcModelsLoading = useBattleStore((s) => s.isNpcModelsLoading)
  const fetchNpcModels = useBattleStore((s) => s.fetchNpcModels)
  const { isStarting, start, cancel } = useNpcBattleStart()

  useEffect(() => {
    if (npcModels.length === 0) fetchNpcModels()
  }, [npcModels.length, fetchNpcModels])

  const groups = groupByFaction(npcModels)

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
        {isNpcModelsLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-op-text/50 text-sm">読み込み中...</p>
          </div>
        ) : (
          groups.map((group) => {
            const display = getFactionDisplay(group.faction)
            const color = display.theme.primary
            return (
              <div key={group.faction}>
                {/* Faction header */}
                <div className="op-faction-header" style={{ color }}>
                  <div className="op-faction-bar" style={{ background: color }} />
                  {display.name}
                  <div className="op-faction-line" style={{ background: color }} />
                </div>

                {/* NPC buttons */}
                {group.models.map((npc) => {
                  const isSelected = selectedNpcModel === npc.model
                  return (
                    <button
                      key={npc.model}
                      onClick={() => setSelectedNpcModel(npc.model)}
                      className={`op-panel op-select-item ${isSelected ? 'is-selected' : ''}`}
                    >
                      <span className="op-opponent-name">{npc.display_name}</span>
                      <span
                        className="op-badge clip-xs"
                        style={{
                          background: `color-mix(in srgb, ${color} 12%, transparent)`,
                          color,
                          borderColor: `color-mix(in srgb, ${color} 28%, transparent)`,
                        }}
                      >
                        {npc.difficulty.toUpperCase()}
                      </span>
                    </button>
                  )
                })}
              </div>
            )
          })
        )}
      </div>

      {/* Confirm */}
      <Button
        variant="primary"
        size="lg"
        isWide
        disabled={!selectedNpcModel || isStarting}
        isLoading={isStarting}
        onClick={start}
      >
        バトル開始
      </Button>

      <ConnectingDialog isOpen={isStarting} onCancel={cancel} />
    </div>
  )
}
