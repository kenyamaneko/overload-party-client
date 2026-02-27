import { usePlayerStore } from '@/stores/playerStore'
import { getFactionDisplay } from '@/lib/factions'

export function PlayerInfoCard() {
  const player = usePlayerStore((s) => s.player)

  if (!player) {
    return (
      <div className="bg-op-bg-darker rounded-xl p-4 animate-pulse">
        <div className="h-5 w-32 bg-op-text/10 rounded mb-3" />
        <div className="h-3 w-48 bg-op-text/10 rounded" />
      </div>
    )
  }

  const nextLevelExp = 60 * player.level * player.level
  const expPercent = nextLevelExp > 0
    ? Math.round((player.exp / nextLevelExp) * 100)
    : 0

  return (
    <div className="bg-op-bg-darker rounded-xl p-4">
      {/* Name + Faction */}
      <div className="flex items-center gap-3 mb-3">
        <h2 className="text-xl font-bold text-op-text">{player.username}</h2>
        {player.selected_faction && (() => {
          const fi = getFactionDisplay(player.selected_faction)
          return (
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full text-white ${fi.bgClass}`}>
              {fi.name}
            </span>
          )
        })()}
      </div>

      {/* Level + EXP bar */}
      <div className="mb-3">
        <div className="flex justify-between text-sm text-op-text/70 mb-1">
          <span>Lv. {player.level}</span>
          <span>{player.exp} / {nextLevelExp} EXP</span>
        </div>
        <div className="h-2 bg-op-bg-dark rounded-full overflow-hidden">
          <div
            className="h-full bg-op-accent rounded-full transition-all duration-500"
            style={{ width: `${expPercent}%` }}
          />
        </div>
      </div>

    </div>
  )
}
