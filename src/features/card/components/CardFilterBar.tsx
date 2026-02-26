import type { CardType } from '@/types/card'
import type { FactionId } from '@/generated/constants'
import { FACTION_DISPLAY } from '@/lib/factions'
import type { FactionKey } from '@/lib/factions'
import type { SortKey, OwnershipFilter } from '../hooks/useCardList'

interface CardFilterBarProps {
  factionFilter: FactionId | 'neutral' | 'all'
  onFactionChange: (v: FactionId | 'neutral' | 'all') => void
  typeFilter: CardType | 'all'
  onTypeChange: (v: CardType | 'all') => void
  ownershipFilter: OwnershipFilter
  onOwnershipChange: (v: OwnershipFilter) => void
  sortKey: SortKey
  onSortChange: (v: SortKey) => void
  searchQuery: string
  onSearchChange: (v: string) => void
}

const selectClass = 'bg-op-bg-darker text-op-text text-xs rounded px-2 py-1.5 border border-op-primary/20 focus:border-op-primary/50 outline-none'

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
}: CardFilterBarProps) {
  return (
    <div className="space-y-2">
      {/* Search */}
      <input
        type="text"
        placeholder="Search cards..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full bg-op-bg-darker text-op-text text-sm rounded-lg px-3 py-2 border border-op-primary/20 focus:border-op-primary/50 outline-none placeholder:text-op-text/30"
      />

      {/* Filters row */}
      <div className="flex gap-2 flex-wrap">
        <select
          value={factionFilter}
          onChange={(e) => onFactionChange(e.target.value as FactionId | 'neutral' | 'all')}
          className={selectClass}
        >
          <option value="all">All Factions</option>
          {(Object.keys(FACTION_DISPLAY) as FactionKey[]).map((id) => (
            <option key={id} value={id}>{FACTION_DISPLAY[id].name}</option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => onTypeChange(e.target.value as CardType | 'all')}
          className={selectClass}
        >
          <option value="all">All Types</option>
          <option value="resource">Resource</option>
          <option value="support">Support</option>
          <option value="action">Action</option>
        </select>

        <select
          value={ownershipFilter}
          onChange={(e) => onOwnershipChange(e.target.value as OwnershipFilter)}
          className={selectClass}
        >
          <option value="all">All</option>
          <option value="owned">Owned</option>
          <option value="not_owned">Not Owned</option>
        </select>

        <select
          value={sortKey}
          onChange={(e) => onSortChange(e.target.value as SortKey)}
          className={selectClass}
        >
          <option value="card_no">No.</option>
          <option value="name">Name</option>
          <option value="cost">Cost</option>
          <option value="throughput">TP</option>
        </select>
      </div>
    </div>
  )
}
