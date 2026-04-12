import { useTranslation } from 'react-i18next'
import { Button, Modal } from '@/components'
import type { ProductResponse } from '@/types/shop'

interface PurchaseModalProps {
  item: ProductResponse | null
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

/** PurchaseModal は購入確認モーダルを表示します */
export function PurchaseModal({ item, isOpen, onClose, onConfirm }: PurchaseModalProps) {
  const { t } = useTranslation('shop')
  if (!item) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-op-text mb-2">{t('purchase.title')}</h3>
        <p className="text-sm text-op-text/60 mb-1">{item.name}</p>
        <p className="text-lg font-bold text-op-accent mb-4">{item.price}</p>
        <div className="flex gap-3 justify-center">
          <Button variant="ghost" onClick={onClose}>{t('common:cancel')}</Button>
          <Button onClick={onConfirm}>{t('purchase.buy')}</Button>
        </div>
      </div>
    </Modal>
  )
}
