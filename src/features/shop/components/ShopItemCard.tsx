import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ProductResponse } from '@/types/shop'

interface ShopItemCardProps {
  item: ProductResponse
}

/** ShopItemCard はショップの商品カードを表示します */
export function ShopItemCard({ item }: ShopItemCardProps) {
  const { t } = useTranslation('shop')
  const navigate = useNavigate()
  const disableOwned = item.is_owned && item.type !== 'subscription'

  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      onClick={() => navigate(`/shop/${item.product_id}`)}
      className={`op-panel shrink-0 w-48 flex flex-col overflow-hidden cursor-pointer ${disableOwned ? 'opacity-60' : ''}`}
    >
      {/* Image placeholder */}
      <div className="clip-sm mx-3 mt-3 aspect-[4/3] bg-slate-400 flex items-center justify-center">
        <span className="text-3xl opacity-30">📦</span>
      </div>

      <div className="p-3 pt-2 flex flex-col flex-1">
        <h3 className="text-xs font-bold text-op-text mb-auto">{item.name}</h3>
        {disableOwned ? (
          <div className="w-full text-center text-xs font-bold clip-sm py-1.5 mt-2 op-text-muted bg-white/3">
            {t('owned')}
          </div>
        ) : (
          <div className="w-full bg-op-accent/10 text-op-accent text-xs font-bold clip-sm py-1.5 text-center mt-2">
            ¥{item.price}
          </div>
        )}
      </div>
    </motion.div>
  )
}
