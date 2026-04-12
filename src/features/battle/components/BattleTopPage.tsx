import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useBattleStore } from '@/stores/battleStore'
import { Button } from '@/components'

/** BattleTopPage はバトルモード選択画面を表示します */
export function BattleTopPage() {
  const { t } = useTranslation('battle')
  const navigate = useNavigate()
  const setSelectedMode = useBattleStore((s) => s.setSelectedMode)

  function handleNpc() {
    setSelectedMode('npc')
    navigate('/battle/deck-select')
  }

  return (
    <div className="op-battle-content">
      {/* Header */}
      <div className="op-page-header">
        <button className="op-back-btn" onClick={() => navigate('/home')}>
          <svg width="6" height="8" viewBox="0 0 6 8" fill="none">
            <path d="M5 1L1 4L5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          HOME
        </button>
        <span className="op-page-title">BATTLE</span>
        <div className="op-header-spacer" />
      </div>

      {/* PvP CTA */}
      <button className="op-panel op-pvp-cta" onClick={() => alert('PvP: 未実装')}>
        <span className="text-4xl font-extrabold tracking-[5px] leading-none text-op-error select-none">
          PvP
        </span>
        <span className="op-pvp-sub">
          {t('modes.pvp.description')}
        </span>
      </button>

      {/* Divider */}
      <div className="op-divider">
        <div className="op-divider-line" />
        <span className="op-divider-text">OR</span>
        <div className="op-divider-line" />
      </div>

      {/* Sub modes */}
      <div className="flex gap-1.5">
        <Button className="flex-1" onClick={handleNpc}>
          NPC
        </Button>
        <Button className="flex-1" onClick={() => navigate('/spectate')}>
          {t('modes.spectate.title')}
        </Button>
      </div>
    </div>
  )
}
