import { usePlayerStore } from '@/stores/playerStore'

export function DailyBattleCard() {
  const info = usePlayerStore((s) => s.playerInfo)

  if (!info) return null

  const { dailyBattleCount, dailyBattleLimit, isPremium } = info
  const remaining = dailyBattleLimit - dailyBattleCount
  const usagePercent = dailyBattleLimit > 0
    ? Math.round((dailyBattleCount / dailyBattleLimit) * 100)
    : 0

  return (
    <div className="bg-op-bg-darker rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-op-text/70">Today's Battles</span>
        {isPremium ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-op-accent/20 text-op-accent">
            PREMIUM
          </span>
        ) : (
          <span className="text-xs text-op-text/40">
            {dailyBattleCount} / {dailyBattleLimit}
          </span>
        )}
      </div>

      {isPremium ? (
        <p className="text-sm text-op-accent">Unlimited</p>
      ) : (
        <>
          {/* Progress bar */}
          <div className="h-2 bg-op-bg-dark rounded-full overflow-hidden mb-2">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remaining <= 2 ? 'bg-op-error' : remaining <= 5 ? 'bg-op-warning' : 'bg-op-success'
              }`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>

          <p className={`text-sm font-bold ${
            remaining <= 0 ? 'text-op-error' : remaining <= 2 ? 'text-op-warning' : 'text-op-text'
          }`}>
            {remaining <= 0
              ? 'No battles remaining today'
              : `${remaining} battles remaining`}
          </p>
        </>
      )}
    </div>
  )
}
