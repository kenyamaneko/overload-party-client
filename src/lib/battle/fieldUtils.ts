import type { Field, OpponentField, ResourceInstance, SupportInstance, HiddenSupportInstance } from '@/types/game'

type AnyField = Field | OpponentField
type AnySlot = ResourceInstance | SupportInstance | HiddenSupportInstance | null

/**
 * ゾーン名からフィールドのスロット配列を取得する。
 * BattleFieldPage・FieldSlot など複数箇所で使う共通ロジック。
 */
export function getZoneSlots(field: AnyField, zone: string): AnySlot[] {
  switch (zone) {
    case 'frontend': return field.frontend
    case 'backend': return field.backend
    case 'support': return field.support
    default: return []
  }
}
