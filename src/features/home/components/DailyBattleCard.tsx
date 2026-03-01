import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/playerStore'
import { api } from '@/lib/api'
import type { BattleLimitResponse } from '@/types/api'

export function DailyBattleCard() {
  const { t } = useTranslation('home')
  const player = usePlayerStore((s) => s.player)
  const [battleLimit, setBattleLimit] = useState<BattleLimitResponse | null>(null)

  useEffect(() => {
    if (!player) return
    api.getBattleLimit().then((res) => {
      if (res.ok && res.data) setBattleLimit(res.data)
    })
  }, [player])

  if (!battleLimit) return null

  const { daily_battle_count, daily_battle_limit, can_battle } = battleLimit
  const isPremium = daily_battle_limit === -1
  const remaining = isPremium ? Infinity : daily_battle_limit - daily_battle_count
  const usagePercent = daily_battle_limit > 0
    ? Math.round((daily_battle_count / daily_battle_limit) * 100)
    : 0

  return (
    <div className="bg-op-bg-darker rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-op-text/70">{t('dailyBattle.title')}</span>
        {isPremium ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-op-accent/20 text-op-accent">
            {t('dailyBattle.premium')}
          </span>
        ) : (
          <span className="text-xs text-op-text/40">
            {daily_battle_count} / {daily_battle_limit}
          </span>
        )}
      </div>

      {isPremium ? (
        <p className="text-sm text-op-accent">{t('dailyBattle.unlimited')}</p>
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
            !can_battle ? 'text-op-error' : remaining <= 2 ? 'text-op-warning' : 'text-op-text'
          }`}>
            {!can_battle
              ? t('dailyBattle.noBattlesRemaining')
              : t('dailyBattle.battlesRemaining', { remaining })}
          </p>
        </>
      )}
    </div>
  )
}
