import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayerStore } from '@/stores/playerStore'
import { api } from '@/lib/api'
import type { BattleLimitResponse } from '@kenyamaneko/overload-party-api-account'
import { Panel } from '@/components/Panel'
import { showErrorDialog } from '@/stores/errorDialogStore'

const UNLIMITED_DAILY_BATTLE_LIMIT = -1
const PERCENT_MAX = 100

/** DailyBattleRow は本日の対戦回数と上限を表示します */
function DailyBattleRow({ battleLimit }: { battleLimit: BattleLimitResponse }) {
  const { t } = useTranslation('home')
  const isUnlimited = battleLimit.daily_battle_limit === UNLIMITED_DAILY_BATTLE_LIMIT
  const battleCount = battleLimit.daily_battle_count
  const battleMax = battleLimit.daily_battle_limit
  const battlePercent = isUnlimited
    ? PERCENT_MAX
    : battleMax > 0
      ? Math.min(PERCENT_MAX, Math.round((battleCount / battleMax) * PERCENT_MAX))
      : 0

  return (
    <div className="flex items-center gap-2.5" style={{ padding: '7px 10px' }}>
      <span className="text-[9px] tracking-wider font-bold op-text-warm whitespace-nowrap">{t('dailyBattle.label')}</span>
      <div className="h-1 bg-op-yellow/5" style={{ width: 80, flexShrink: 0, clipPath: 'polygon(2px 0%, 100% 0%, 100% 100%, 0% 100%, 0% 2px)' }}>
        <div className="h-full" style={{ width: `${battlePercent}%`, background: 'linear-gradient(90deg, #ffd740, #ffb300)' }} />
      </div>
      {isUnlimited ? (
        <span className="text-[10px] font-extrabold text-op-accent leading-none">
          {t('dailyBattle.unlimited')}
        </span>
      ) : (
        <span className="text-[10px] font-extrabold text-op-yellow leading-none">{battleCount}/{battleMax}</span>
      )}
    </div>
  )
}

/** PlayerInfoCard はプレイヤーの基本情報カードを表示します */
export function PlayerInfoCard() {
  const player = usePlayerStore((s) => s.player)
  const [battleLimit, setBattleLimit] = useState<BattleLimitResponse | null>(null)

  useEffect(() => {
    if (!player) return
    // 失敗時は stale state で描画し続けるのではなく、必ずエラーを露出させる。
    api.getBattleLimit().then((res) => {
      if (res.ok && res.data) {
        setBattleLimit(res.data)
        return
      }
      console.error('[PlayerInfoCard] getBattleLimit failed:', res.error)
      showErrorDialog('common:loadFailed', res.error ?? 'common:loadFailedDetail')
    })
  }, [player])

  if (!player) {
    return (
      <Panel className="p-3" edgeColor="var(--color-op-accent)">
        <div className="animate-pulse">
          <div className="flex items-center gap-3 mb-2.5">
            <div className="clip-sm w-10 h-10 bg-op-surface" />
            <div className="flex-1">
              <div className="h-3 w-20 rounded mb-2 bg-white/5" />
              <div className="h-2 w-32 rounded bg-white/3" />
            </div>
          </div>
        </div>
      </Panel>
    )
  }

  const nextLevelExp = player.level_exp_required
  const currentExp = player.level_exp_current
  const expPercent = nextLevelExp > 0
    ? Math.min(100, Math.round((currentExp / nextLevelExp) * 100))
    : 0

  return (
    <Panel className="p-3 overflow-hidden" edgeColor="linear-gradient(90deg, #7aa2f7, #b388ff, transparent)">
      {/* Player info row */}
      <div className="flex items-center gap-3 mb-2.5">
        {/* Avatar */}
        <div className="shrink-0 w-10 h-10 rounded-full bg-op-surface border-2 border-op-accent/20 flex items-center justify-center text-lg">
          {player.equipped_icon_no ? `${player.equipped_icon_no}` : '👤'}
        </div>

        {/* Name + Level + XP */}
        <div className="flex-1 min-w-0">
          <span
            data-testid="player-name"
            className="block truncate text-xs font-extrabold text-white/90 mb-1"
          >
            {player.name ?? ''}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-extrabold tracking-wider text-op-accent shrink-0">
              LV.{player.level}
            </span>
            <div className="h-1 clip-sm bg-white/4" style={{ width: 120, flexShrink: 0 }}>
              <div
                className="h-full transition-all duration-500"
                style={{ width: `${expPercent}%`, background: 'linear-gradient(90deg, #7aa2f7, #b388ff)' }}
              />
            </div>
            <span className="text-[10px] font-extrabold op-text-muted">Exp</span>
          </div>
        </div>
      </div>

      {/* Daily battle count */}
      {battleLimit && <DailyBattleRow battleLimit={battleLimit} />}
    </Panel>
  )
}
