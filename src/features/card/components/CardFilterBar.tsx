import { useTranslation } from 'react-i18next'
import { CARD_TYPES, type FactionId, type CardType } from '@kenyamaneko/overload-party-game-design-constants'
import { FACTION_DISPLAY } from '@/lib/factions'
import type { FactionKey } from '@/lib/factions'
import type { SortKey, OwnershipFilter } from '../hooks/useCardList'

interface CardFilterBarProps {
  factionFilter: FactionId | 'Neutral' | 'all'
  onFactionChange: (v: FactionId | 'Neutral' | 'all') => void
  typeFilter: CardType | 'all'
  onTypeChange: (v: CardType | 'all') => void
  ownershipFilter: OwnershipFilter
  onOwnershipChange: (v: OwnershipFilter) => void
  sortKey: SortKey
  onSortChange: (v: SortKey) => void
  searchQuery: string
  onSearchChange: (v: string) => void
  /** 宣言陣営でカードプールがロックされている場合に陣営フィルタを隠す。 */
  hideFactionFilter?: boolean
}

const selectClass = 'bg-op-bg-darker text-op-text text-xs clip-sm px-2 py-1.5 outline-none'

/** CardFilterBar はカード一覧のフィルターバーを表示します */
export function CardFilterBar({
  factionFilter,
  onFactionChange,
  typeFilter,
  onTypeChange,
  ownershipFilter,
  onOwnershipChange,
  sortKey,
  onSortChange,
  searchQuery,
  onSearchChange,
  hideFactionFilter = false,
}: CardFilterBarProps) {
  const { t } = useTranslation('card')
  return (
    <div className="space-y-2">
      {/* Search */}
      <input
        type="text"
        placeholder={t('filter.searchPlaceholder')}
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full bg-op-bg-darker text-op-text text-sm clip-sm px-3 py-2 outline-none placeholder:text-op-text/30"
      />

      {/* Filters row */}
      <div className="flex gap-2 flex-wrap">
        {!hideFactionFilter && (
          <select
            value={factionFilter}
            onChange={(e) => onFactionChange(e.target.value as FactionId | 'Neutral' | 'all')}
            className={selectClass}
          >
            <option value="all">{t('filter.allFactions')}</option>
            {(Object.keys(FACTION_DISPLAY) as FactionKey[]).map((id) => (
              <option key={id} value={id}>{FACTION_DISPLAY[id].name}</option>
            ))}
          </select>
        )}

        <select
          value={typeFilter}
          onChange={(e) => onTypeChange(e.target.value as CardType | 'all')}
          className={selectClass}
        >
          <option value="all">{t('filter.allTypes')}</option>
          {CARD_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select
          value={ownershipFilter}
          onChange={(e) => onOwnershipChange(e.target.value as OwnershipFilter)}
          className={selectClass}
        >
          <option value="all">{t('filter.all')}</option>
          <option value="owned">{t('filter.owned')}</option>
          <option value="not_owned">{t('filter.notOwned')}</option>
        </select>

        <select
          value={sortKey}
          onChange={(e) => onSortChange(e.target.value as SortKey)}
          className={selectClass}
        >
          <option value="card_id">{t('filter.sortNo')}</option>
          <option value="name">{t('filter.sortName')}</option>
          <option value="cost">{t('filter.sortCost')}</option>
          <option value="throughput">{t('filter.sortTp')}</option>
        </select>
      </div>
    </div>
  )
}
