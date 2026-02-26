import { motion } from 'framer-motion'
import type { ShopItem } from '@/types/shop'

interface ShopItemCardProps {
  item: ShopItem
  onPurchase: (itemId: string) => void
}

const currencySymbol: Record<string, string> = {
  coin: 'C',
  gem: 'G',
  real: '¥',
}

export function ShopItemCard({ item, onPurchase }: ShopItemCardProps) {
  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      className="bg-op-bg-darker rounded-xl p-4 border border-op-primary/10"
    >
      <h3 className="text-sm font-semibold text-op-text mb-1">{item.name}</h3>
      <p className="text-xs text-op-text/50 mb-3">{item.description}</p>
      <button
        onClick={() => onPurchase(item.id)}
        className="w-full bg-op-accent/10 text-op-accent text-sm font-semibold rounded-lg py-1.5 hover:bg-op-accent/20 transition-colors"
      >
        {currencySymbol[item.currency] ?? ''}{item.price}
      </button>
    </motion.div>
  )
}
