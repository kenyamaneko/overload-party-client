import { useState, useMemo, useCallback } from 'react'
import type { Product, Initiative } from '@kenyamaneko/overload-party-api-card'
import type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'
import { useProductStore } from '@/stores/productStore'

/** デッキ構成 (宣言陣営とプロダクト/施策セット) の値。新規ドラフトは全 null。 */
export interface DeckCompositionInit {
  faction: FactionId | null
  productId: string | null
  routineId: string | null
  specialId: string | null
}

/** useDeckComposition の引数。 */
interface UseDeckCompositionArgs extends DeckCompositionInit {
  /** デッキに 1 枚でもカードがあるか。true の間は宣言陣営をロックする。 */
  hasCards: boolean
}

/** useDeckComposition の返り値。 */
export interface DeckComposition extends DeckCompositionInit {
  availableProducts: Product[]
  availableRoutines: Initiative[]
  availableSpecials: Initiative[]
  isFactionLocked: boolean
  isComposed: boolean
  setFaction: (faction: FactionId) => void
  setProduct: (productId: string) => void
  setRoutine: (routineId: string) => void
  setSpecial: (specialId: string) => void
  reset: (init: DeckCompositionInit) => void
}

/** useDeckComposition は宣言陣営・プロダクト・施策セットの選択状態を、整合ルール
 * (陣営ロック・上流変更時の下流リセット) と候補導出とともに一元管理します。 */
export function useDeckComposition(args: UseDeckCompositionArgs): DeckComposition {
  const [faction, setFactionState] = useState<FactionId | null>(args.faction)
  const [productId, setProductIdState] = useState<string | null>(args.productId)
  const [routineId, setRoutineIdState] = useState<string | null>(args.routineId)
  const [specialId, setSpecialIdState] = useState<string | null>(args.specialId)

  const products = useProductStore((s) => s.products)

  const isFactionLocked = args.hasCards

  const setFaction = useCallback(
    (next: FactionId) => {
      if (isFactionLocked) return
      setFactionState(next)
      setProductIdState(null)
      setRoutineIdState(null)
      setSpecialIdState(null)
    },
    [isFactionLocked],
  )

  const setProduct = useCallback((next: string) => {
    setProductIdState(next)
    setRoutineIdState(null)
    setSpecialIdState(null)
  }, [])

  const setRoutine = useCallback((next: string) => setRoutineIdState(next), [])
  const setSpecial = useCallback((next: string) => setSpecialIdState(next), [])

  const reset = useCallback((init: DeckCompositionInit) => {
    setFactionState(init.faction)
    setProductIdState(init.productId)
    setRoutineIdState(init.routineId)
    setSpecialIdState(init.specialId)
  }, [])

  const availableProducts = useMemo(
    () => (faction ? products.filter((p) => p.is_active && p.faction === faction) : []),
    [faction, products],
  )

  const selectedProduct = useMemo(
    () => products.find((p) => p.product_id === productId),
    [products, productId],
  )

  const availableRoutines = useMemo(
    () => (selectedProduct?.initiatives ?? []).filter((i) => i.is_active && i.kind === 'routine'),
    [selectedProduct],
  )

  const availableSpecials = useMemo(
    () => (selectedProduct?.initiatives ?? []).filter((i) => i.is_active && i.kind === 'special'),
    [selectedProduct],
  )

  const isComposed = faction !== null && productId !== null && routineId !== null && specialId !== null

  return {
    faction,
    productId,
    routineId,
    specialId,
    availableProducts,
    availableRoutines,
    availableSpecials,
    isFactionLocked,
    isComposed,
    setFaction,
    setProduct,
    setRoutine,
    setSpecial,
    reset,
  }
}
