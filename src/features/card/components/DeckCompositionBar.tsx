import { useTranslation } from 'react-i18next'
import type { Product, Initiative } from '@kenyamaneko/overload-party-api-card'
import type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'
import { getFactionDisplay, FACTION_DISPLAY } from '@/lib/factions'

/** デッキの宣言陣営・プロダクト・施策セットの選択状態と操作。useDeckEdit から渡す。 */
export interface DeckCompositionControls {
  faction: FactionId | null
  productId: string | null
  routineId: string | null
  specialId: string | null
  isFactionLocked: boolean
  availableFactions: FactionId[]
  availableProducts: Product[]
  availableRoutines: Initiative[]
  availableSpecials: Initiative[]
  setFaction: (faction: FactionId) => void
  setProduct: (productId: string) => void
  setRoutine: (routineId: string) => void
  setSpecial: (specialId: string) => void
}

interface DeckCompositionBarProps {
  editable: boolean
  composition: DeckCompositionControls
}

const compactSelect = 'bg-op-bg-darker text-op-text text-[10px] clip-sm px-1.5 py-1 outline-none disabled:opacity-40'

/**
 * 施策の表示文字列を生成します
 * @param initiative 整形対象の施策
 * @returns 表示用文字列
 */
function formatInitiative(initiative: Initiative): string {
  return `${initiative.name} (Insight ${initiative.insight_cost})`
}

/**
 * 陣営をコンパクトに表示します
 * @param faction 表示する陣営
 * @returns 陣営バッジ要素
 */
function FactionBadge({ faction }: { faction: FactionId }) {
  const display = getFactionDisplay(faction)
  return (
    <span className="flex items-center gap-1 text-[10px] text-op-text/80">
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: display.color }} />
      {display.name}
    </span>
  )
}

/**
 * DeckCompositionBar はデッキの宣言陣営・プロダクト・施策セットをデッキ名の近くに
 * コンパクト表示/編集します
 * @param editable 編集可能か (false は閲覧表示)
 * @param composition 構成の選択状態と操作
 * @returns 構成バー要素
 */
export function DeckCompositionBar({ editable, composition }: DeckCompositionBarProps) {
  const { t } = useTranslation('card')
  const {
    faction, productId, routineId, specialId, isFactionLocked,
    availableFactions, availableProducts, availableRoutines, availableSpecials,
    setFaction, setProduct, setRoutine, setSpecial,
  } = composition

  if (!editable) {
    if (!faction) return null
    const product = availableProducts.find((p) => p.product_id === productId)
    const routine = availableRoutines.find((i) => i.initiative_id === routineId)
    const special = availableSpecials.find((i) => i.initiative_id === specialId)
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 px-3 py-1 text-[10px] text-op-text/60 border-b border-op-border">
        <FactionBadge faction={faction} />
        {product && <span>· {product.product_name}</span>}
        {routine && <span>· {routine.name}</span>}
        {special && <span>· {special.name}</span>}
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 px-3 py-1.5 border-b border-op-border">
      {isFactionLocked && faction ? (
        <span className="flex items-center gap-1">
          <FactionBadge faction={faction} />
          <span className="text-[9px] text-op-text/40">{t('deck.factionLockedHint')}</span>
        </span>
      ) : (
        <select
          value={faction ?? ''}
          onChange={(e) => setFaction(e.target.value as FactionId)}
          className={compactSelect}
        >
          <option value="" disabled>{t('deck.selectFaction')}</option>
          {availableFactions.map((id) => (
            <option key={id} value={id}>{FACTION_DISPLAY[id].name}</option>
          ))}
        </select>
      )}

      <select
        value={productId ?? ''}
        onChange={(e) => setProduct(e.target.value)}
        disabled={!faction}
        className={compactSelect}
      >
        <option value="" disabled>{faction ? t('deck.selectProduct') : t('deck.selectFactionFirst')}</option>
        {availableProducts.map((p) => (
          <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
        ))}
      </select>

      <select
        value={routineId ?? ''}
        onChange={(e) => setRoutine(e.target.value)}
        disabled={!productId}
        className={compactSelect}
      >
        <option value="" disabled>{productId ? t('deck.selectRoutine') : t('deck.selectProductFirst')}</option>
        {availableRoutines.map((i) => (
          <option key={i.initiative_id} value={i.initiative_id}>{formatInitiative(i)}</option>
        ))}
      </select>

      <select
        value={specialId ?? ''}
        onChange={(e) => setSpecial(e.target.value)}
        disabled={!productId}
        className={compactSelect}
      >
        <option value="" disabled>{productId ? t('deck.selectSpecial') : t('deck.selectProductFirst')}</option>
        {availableSpecials.map((i) => (
          <option key={i.initiative_id} value={i.initiative_id}>{formatInitiative(i)}</option>
        ))}
      </select>
    </div>
  )
}
