import { motion } from 'framer-motion'
import type { ShopItem } from '@/types/shop'

interface ShopItemCardProps {
  item: ShopItem
  onPurchase: (itemId: string) => void
}

export function ShopItemCard({ item, onPurchase }: ShopItemCardProps) {
  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      className="op-panel shrink-0 w-48 flex flex-col overflow-hidden"
    >
      {/* Image placeholder */}
      <div className="clip-sm mx-3 mt-3 aspect-[4/3] bg-op-surface flex items-center justify-center">
        <span className="text-3xl opacity-30">📦</span>
      </div>

      <div className="p-3 pt-2 flex flex-col flex-1">
        <h3 className="text-xs font-bold text-op-text mb-auto">{item.name}</h3>
        <button
          onClick={() => onPurchase(item.id)}
          className="w-full bg-op-accent/10 text-op-accent text-xs font-bold clip-sm py-1.5 hover:bg-op-accent/20 transition-colors mt-2"
        >
          ¥{item.price}
        </button>
      </div>
    </motion.div>
  )
}
