import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { BackButton } from '@/components/BackButton'
import { useShopStore } from '@/stores/shopStore'
import type { ShopCategory } from '@/types/shop'
import { LoadingSpinner } from '@/components'
import { ShopItemCard } from './ShopItemCard'

const categoryKeys: { key: ShopCategory | 'all'; labelKey: string }[] = [
  { key: 'all', labelKey: 'categories.all' },
  { key: 'pack', labelKey: 'categories.packs' },
  { key: 'cosmetic', labelKey: 'categories.cosmetics' },
  { key: 'stamp', labelKey: 'categories.stamps' },
  { key: 'premium', labelKey: 'categories.premium' },
]

/** ShopPage はショップ画面を表示します */
export function ShopPage() {
  const { t } = useTranslation('shop')

  const items = useShopStore((s) => s.items)
  const selectedCategory = useShopStore((s) => s.selectedCategory)
  const isLoading = useShopStore((s) => s.isLoading)
  const fetchItems = useShopStore((s) => s.fetchItems)
  const setCategory = useShopStore((s) => s.setCategory)
  const getFilteredItems = useShopStore((s) => s.getFilteredItems)

  useEffect(() => {
    if (items.length === 0) fetchItems()
  }, [items.length, fetchItems])

  const filtered = getFilteredItems()

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div className="mb-1.5">
        <BackButton />
      </div>
      <h1 className="text-lg font-bold text-op-primary pt-2">{t('pageTitle')}</h1>

      {/* Category tabs */}
      <div className="flex gap-1.5">
        {categoryKeys.map((cat) => {
          const active = selectedCategory === cat.key
          return (
            <button
              key={cat.key}
              onClick={() => setCategory(cat.key)}
              className={`op-filter-tab ${active ? 'is-active' : ''}`}
            >
              <div className="op-filter-tab-border" />
              {active && <div className="op-filter-tab-edge" />}
              <span className="relative z-[1]">{t(cat.labelKey)}</span>
            </button>
          )
        })}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {filtered.map((item) => (
            <ShopItemCard
              key={item.product_id}
              item={item}
            />
          ))}
        </div>
      )}
    </div>
  )
}
