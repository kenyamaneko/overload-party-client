import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components'
import { GlassDialog } from '@/components/GlassDialog'
import { useShopStore } from '@/stores/shopStore'
import { assetUrl } from '@/lib/assets/assetUrl'
import { resolvePurchasePlatform } from '@/lib/iap/purchasePlatform'
import { PurchaseModal } from './PurchaseModal'

/** ShopDetailPage はショップ商品の詳細画面を表示します */
export function ShopDetailPage() {
  const { productId } = useParams<{ productId: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation('shop')

  const items = useShopStore((s) => s.items)
  const fetchItems = useShopStore((s) => s.fetchItems)
  const purchase = useShopStore((s) => s.purchase)

  const [isPurchaseVisible, setIsPurchaseVisible] = useState(false)
  const [isCompletionVisible, setIsCompletionVisible] = useState(false)
  const [hasImgError, setHasImgError] = useState(false)

  useEffect(() => {
    if (items.length === 0) fetchItems()
  }, [items.length, fetchItems])

  const item = items.find((i) => i.product_id === productId)

  if (items.length === 0) return null
  if (!item) {
    navigate('/shop', { replace: true })
    return null
  }

  const disableOwned = item.is_owned && item.type !== 'subscription'
  const hasImage = item.image_url && !hasImgError
  const canPurchase = resolvePurchasePlatform() !== null

  async function handleConfirmPurchase() {
    if (!productId) return
    const isPurchased = await purchase(productId)
    setIsPurchaseVisible(false)
    if (isPurchased) setIsCompletionVisible(true)
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      {/* Back */}
      <button onClick={() => navigate('/shop')} className="op-back-btn">
        <svg width="8" height="10" viewBox="0 0 6 8" fill="none">
          <path d="M5 1L1 4L5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t('pageTitle')}
      </button>

      {/* Image */}
      <div className="op-panel overflow-hidden">
        <div className="clip-sm mx-4 mt-4 aspect-[4/3] bg-slate-400 flex items-center justify-center">
          {hasImage ? (
            <img
              src={assetUrl(item.image_url!)}
              alt={item.name}
              className="w-full h-full object-cover"
              onError={() => setHasImgError(true)}
            />
          ) : (
            <span className="text-5xl opacity-20">📦</span>
          )}
        </div>

        {/* Info */}
        <div className="p-4 space-y-3">
          <h1 className="text-lg font-bold text-op-text">{item.name}</h1>
          {item.description && (
            <p className="text-sm text-op-text/60 leading-relaxed">{item.description}</p>
          )}
          <p className="text-xl font-bold text-op-accent">¥{item.price}</p>

          {/* Purchase button */}
          {disableOwned ? (
            <div className="w-full text-center text-sm font-bold clip-sm py-2.5 op-text-muted bg-white/3">
              {t('owned')}
            </div>
          ) : canPurchase ? (
            <Button variant="primary" size="lg" isWide onClick={() => setIsPurchaseVisible(true)}>
              {t('purchase.buy')}
            </Button>
          ) : (
            <div className="w-full text-center text-sm font-bold clip-sm py-2.5 op-text-muted bg-white/3">
              {t('purchaseUnavailable')}
            </div>
          )}
        </div>
      </div>

      <PurchaseModal
        item={item}
        isOpen={isPurchaseVisible}
        onClose={() => setIsPurchaseVisible(false)}
        onConfirm={handleConfirmPurchase}
      />

      <GlassDialog
        isOpen={isCompletionVisible}
        onClose={() => setIsCompletionVisible(false)}
        accent="green"
        title={t('purchase.completed')}
        actions={[{ label: t('common:ok'), variant: 'ok', onClick: () => setIsCompletionVisible(false) }]}
      />
    </div>
  )
}
