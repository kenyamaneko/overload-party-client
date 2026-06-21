import { useTranslation } from 'react-i18next'
import type { Product, Initiative } from '@kenyamaneko/overload-party-api-card'
import type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'
import { getFactionDisplay, FACTION_DISPLAY } from '@/lib/factions'

interface DeckCompositionBarProps {
  editable: boolean
  faction: FactionId | null
  productId: string | null
  routineId: string | null
  specialId: string | null
  isFactionLocked: boolean
  availableFactions: FactionId[]
  availableProducts: Product[]
  availableRoutines: Initiative[]
  availableSpecials: Initiative[]
  onFactionChange: (faction: FactionId) => void
  onProductChange: (productId: string) => void
  onRoutineChange: (routineId: string) => void
  onSpecialChange: (specialId: string) => void
}

const selectClass = 'flex-1 min-w-0 bg-op-bg-darker text-op-text text-xs clip-sm px-2 py-1.5 outline-none disabled:opacity-40'
const rowClass = 'flex items-center gap-2 px-3 py-1.5'
const labelClass = 'text-[9px] text-op-text/40 font-bold tracking-wider uppercase w-16 flex-shrink-0'

/** 施策の表示名を「名前 (Insight コスト)」形式に整形します */
function formatInitiative(initiative: Initiative): string {
  return `${initiative.name} (Insight ${initiative.insight_cost})`
}

/** DeckCompositionBar はデッキの宣言陣営・プロダクト・施策セットを表示/編集します */
export function DeckCompositionBar({
  editable,
  faction,
  productId,
  routineId,
  specialId,
  isFactionLocked,
  availableFactions,
  availableProducts,
  availableRoutines,
  availableSpecials,
  onFactionChange,
  onProductChange,
  onRoutineChange,
  onSpecialChange,
}: DeckCompositionBarProps) {
  const { t } = useTranslation('card')

  const selectedRoutine = availableRoutines.find((i) => i.initiative_id === routineId)
  const selectedSpecial = availableSpecials.find((i) => i.initiative_id === specialId)
  const selectedProduct = availableProducts.find((p) => p.product_id === productId)

  return (
    <div className="border-b border-op-border bg-op-bg-darker/30">
      {/* 陣営 */}
      <div className={rowClass}>
        <span className={labelClass}>{t('deck.faction')}</span>
        {editable && !isFactionLocked ? (
          <select
            value={faction ?? ''}
            onChange={(e) => onFactionChange(e.target.value as FactionId)}
            className={selectClass}
          >
            <option value="" disabled>{t('deck.selectFaction')}</option>
            {availableFactions.map((id) => (
              <option key={id} value={id}>{FACTION_DISPLAY[id].name}</option>
            ))}
          </select>
        ) : faction ? (
          <span className="flex items-center gap-1.5 text-xs text-op-text">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: getFactionDisplay(faction).color }} />
            {getFactionDisplay(faction).name}
            {editable && isFactionLocked && (
              <span className="text-[9px] text-op-text/40 ml-1">{t('deck.factionLockedHint')}</span>
            )}
          </span>
        ) : (
          <span className="text-xs text-op-text/40">{t('deck.selectFaction')}</span>
        )}
      </div>

      {/* プロダクト */}
      <div className={rowClass}>
        <span className={labelClass}>{t('deck.product')}</span>
        {editable ? (
          <select
            value={productId ?? ''}
            onChange={(e) => onProductChange(e.target.value)}
            disabled={!faction}
            className={selectClass}
          >
            <option value="" disabled>{faction ? t('deck.selectProduct') : t('deck.selectFactionFirst')}</option>
            {availableProducts.map((p) => (
              <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
            ))}
          </select>
        ) : (
          <span className="text-xs text-op-text">{selectedProduct?.product_name ?? '—'}</span>
        )}
      </div>

      {/* ルーチン */}
      <div className={rowClass}>
        <span className={labelClass}>{t('deck.routine')}</span>
        {editable ? (
          <select
            value={routineId ?? ''}
            onChange={(e) => onRoutineChange(e.target.value)}
            disabled={!productId}
            className={selectClass}
          >
            <option value="" disabled>{productId ? t('deck.selectRoutine') : t('deck.selectProductFirst')}</option>
            {availableRoutines.map((i) => (
              <option key={i.initiative_id} value={i.initiative_id}>{formatInitiative(i)}</option>
            ))}
          </select>
        ) : (
          <span className="text-xs text-op-text">{selectedRoutine ? formatInitiative(selectedRoutine) : '—'}</span>
        )}
      </div>

      {/* スペシャル */}
      <div className={rowClass}>
        <span className={labelClass}>{t('deck.special')}</span>
        {editable ? (
          <select
            value={specialId ?? ''}
            onChange={(e) => onSpecialChange(e.target.value)}
            disabled={!productId}
            className={selectClass}
          >
            <option value="" disabled>{productId ? t('deck.selectSpecial') : t('deck.selectProductFirst')}</option>
            {availableSpecials.map((i) => (
              <option key={i.initiative_id} value={i.initiative_id}>{formatInitiative(i)}</option>
            ))}
          </select>
        ) : (
          <span className="text-xs text-op-text">{selectedSpecial ? formatInitiative(selectedSpecial) : '—'}</span>
        )}
      </div>
    </div>
  )
}
