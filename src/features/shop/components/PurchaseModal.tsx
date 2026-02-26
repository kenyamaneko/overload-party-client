import { Button, Modal } from '@/components'
import type { ShopItem } from '@/types/shop'

interface PurchaseModalProps {
  item: ShopItem | null
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export function PurchaseModal({ item, isOpen, onClose, onConfirm }: PurchaseModalProps) {
  if (!item) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-op-text mb-2">Purchase</h3>
        <p className="text-sm text-op-text/60 mb-1">{item.name}</p>
        <p className="text-lg font-bold text-op-accent mb-4">{item.price}</p>
        <div className="flex gap-3 justify-center">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={onConfirm}>Buy</Button>
        </div>
      </div>
    </Modal>
  )
}
