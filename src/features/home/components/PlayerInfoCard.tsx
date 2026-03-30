import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/playerStore'
import { getFactionDisplay } from '@/lib/factions'
import { api } from '@/lib/api'
import type { BattleLimitResponse } from '@/types/api'

export function PlayerInfoCard() {
  const { t } = useTranslation('home')
  const player = usePlayerStore((s) => s.player)
  const [battleLimit, setBattleLimit] = useState<BattleLimitResponse | null>(null)

  useEffect(() => {
    if (!player) return
    api.getBattleLimit().then((res) => {
      if (res.ok && res.data) setBattleLimit(res.data)
    })
  }, [player])

  if (!player) {
    return (
      <div className="bg-op-bg-darker rounded-lg p-4 animate-pulse">
        <div className="flex items-center gap-3.5 mb-3.5">
          <div className="w-12 h-12 rounded-lg bg-op-text/10" />
          <div className="flex-1">
            <div className="h-4 w-24 bg-op-text/10 rounded mb-2" />
            <div className="h-3 w-40 bg-op-text/10 rounded" />
          </div>
        </div>
        <div className="h-10 bg-op-text/5 rounded-md" />
      </div>
    )
  }

  const nextLevelExp = player.level_exp_required ?? 60 * player.level * player.level
  const currentExp = player.level_exp_current ?? player.exp
  const expPercent = nextLevelExp > 0
    ? Math.min(100, Math.round((currentExp / nextLevelExp) * 100))
    : 0

  const factionDisplay = player.selected_faction
    ? getFactionDisplay(player.selected_faction)
    : null

  const battleCount = battleLimit?.daily_battle_count ?? 0
  const battleMax = battleLimit?.daily_battle_limit ?? 10
  const isPremium = battleLimit?.daily_battle_limit === -1

  return (
    <div className="relative bg-op-bg-darker rounded-lg p-4 border border-op-bg-dark overflow-hidden">
      {/* Top gradient line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 opacity-50"
        style={{ background: 'linear-gradient(90deg, var(--color-op-accent), var(--color-op-purple), var(--color-op-accent))' }}
      />

      {/* Player top row: avatar + name/level */}
      <div className="flex items-center gap-3.5 mb-3.5">
        {/* Avatar */}
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl border"
          style={{
            background: 'linear-gradient(135deg, color-mix(in srgb, var(--color-op-accent) 15%, var(--color-op-bg-darker)), color-mix(in srgb, var(--color-op-purple) 15%, var(--color-op-bg-darker)))',
            borderColor: 'color-mix(in srgb, var(--color-op-accent) 25%, transparent)',
          }}
        >
          {player.equipped_icon_no ? `${player.equipped_icon_no}` : '👤'}
        </div>

        {/* Name + Level + XP */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-base font-black text-white truncate">{player.username}</span>
            {factionDisplay && (
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-white ${factionDisplay.bgClass}`}>
                {factionDisplay.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span
              className="text-[9px] font-bold tracking-wider px-2 py-px rounded-sm"
              style={{
                color: 'var(--color-op-accent)',
                background: 'color-mix(in srgb, var(--color-op-accent) 10%, transparent)',
                border: '1px solid color-mix(in srgb, var(--color-op-accent) 20%, transparent)',
              }}
            >
              Lv.{player.level}
            </span>
            <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${expPercent}%`,
                  background: 'linear-gradient(90deg, var(--color-op-accent), var(--color-op-purple))',
                }}
              />
            </div>
            <span className="text-[8px] text-op-text/40 tabular-nums">{currentExp}/{nextLevelExp}</span>
          </div>
        </div>
      </div>

      {/* Daily battle count — embedded inner frame */}
      {battleLimit && (
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-md"
          style={{
            background: 'color-mix(in srgb, var(--color-op-yellow) 4%, var(--color-op-bg-darker))',
            border: '1px solid color-mix(in srgb, var(--color-op-yellow) 12%, transparent)',
          }}
        >
          <div className="flex items-center justify-between flex-1 min-w-0">
            <span className="text-[10px] tracking-wider text-op-text/40">
              {t('dailyBattle.title')}
            </span>
            {isPremium ? (
              <span className="text-sm font-bold text-op-accent">{t('dailyBattle.unlimited')}</span>
            ) : (
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-extrabold tabular-nums" style={{ color: 'var(--color-op-yellow)' }}>
                  {battleCount}
                </span>
                <span className="text-[10px] text-op-text/40">/ {battleMax}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
