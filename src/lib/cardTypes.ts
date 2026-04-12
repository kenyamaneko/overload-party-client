/** CARD_TYPE_ICONS はカードタイプ別の絵文字アイコンマップです */
export const CARD_TYPE_ICONS: Record<string, string> = {
  Compute: '🖥️',
  Container: '📦',
  Orchestrator: '🌀',
  Serverless: '⚡',
  'AI/ML': '🧠',
  Database: '🗄️',
  ObjectStorage: '💾',
  CacheDB: '🧊',
  Platform: '🏗️',
  Attachment: '🔗',
  Strategy: '📋',
  Reactive: '🛡️',
  Incident: '⚠️',
}

/** CARD_TYPE_BADGE_COLORS はカードタイプ別のバッジカラーマップです */
export const CARD_TYPE_BADGE_COLORS: Record<string, string> = {
  Compute: '#42a5f5',
  Container: '#26c6da',
  Orchestrator: '#ab47bc',
  Serverless: '#66bb6a',
  'AI/ML': '#ef5350',
  Database: '#ffa726',
  CacheDB: '#78909c',
  ObjectStorage: '#26a69a',
  Platform: '#7e57c2',
  Attachment: '#ec407a',
  Strategy: '#42a5f5',
  Reactive: '#66bb6a',
  Incident: '#ef5350',
}

/** getCardTypeIcon はカードタイプに対応する絵文字アイコンを返します */
export function getCardTypeIcon(cardType: string): string {
  return CARD_TYPE_ICONS[cardType] ?? '❓'
}

/** getCardTypeBadgeColor はカードタイプに対応するバッジカラーを返します */
export function getCardTypeBadgeColor(cardType: string): string {
  return CARD_TYPE_BADGE_COLORS[cardType] ?? '#78909c'
}

const DATA_TYPES = new Set(['Database', 'ObjectStorage', 'CacheDB'])

/** カードタイプが DB/ストレージ系（TP の代わりに Yield を使用）かどうかを返します */
export function isDataType(cardType: string): boolean {
  return DATA_TYPES.has(cardType)
}
