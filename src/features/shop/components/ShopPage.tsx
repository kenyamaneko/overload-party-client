import { useEffect, useState } from 'react'
import { useShopStore } from '@/stores/shopStore'
import type { ShopCategory } from '@/types/shop'
import { LoadingSpinner } from '@/components'
import { ShopItemCard } from './ShopItemCard'
import { PurchaseModal } from './PurchaseModal'

const categories: { key: ShopCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'card_pack', label: 'Packs' },
  { key: 'stamp', label: 'Stamps' },
  { key: 'premium', label: 'Premium' },
]

export function ShopPage() {
  const items = useShopStore((s) => s.items)
  const selectedCategory = useShopStore((s) => s.selectedCategory)
  const isLoading = useShopStore((s) => s.isLoading)
  const fetchItems = useShopStore((s) => s.fetchItems)
  const setCategory = useShopStore((s) => s.setCategory)
  const purchase = useShopStore((s) => s.purchase)

  const [purchaseTarget, setPurchaseTarget] = useState<string | null>(null)

  useEffect(() => {
    if (items.length === 0) fetchItems()
  }, [items.length, fetchItems])

  const filtered = selectedCategory === 'all'
    ? items
    : items.filter((i) => i.category === selectedCategory)

  const targetItem = items.find((i) => i.id === purchaseTarget) ?? null

  async function handleConfirmPurchase() {
    if (!purchaseTarget) return
    await purchase(purchaseTarget)
    setPurchaseTarget(null)
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <h1 className="text-lg font-bold text-op-primary pt-2">Shop</h1>

      {/* Category tabs */}
      <div className="flex gap-2">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setCategory(cat.key)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              selectedCategory === cat.key
                ? 'bg-op-accent text-white'
                : 'bg-op-bg-darker text-op-text/50 hover:text-op-text'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((item) => (
            <ShopItemCard
              key={item.id}
              item={item}
              onPurchase={setPurchaseTarget}
            />
          ))}
        </div>
      )}

      <PurchaseModal
        item={targetItem}
        isOpen={purchaseTarget !== null}
        onClose={() => setPurchaseTarget(null)}
        onConfirm={handleConfirmPurchase}
      />
    </div>
  )
}
