export const CARD_TYPE_ICONS: Record<string, string> = {
  Compute: '🖥️',
  Container: '📦',
  Orchestrator: '🌀',
  Serverless: '⚡',
  'AI/ML': '🧠',
  Database: '🗄️',
  NoSQL: '⚡',
  ObjectStorage: '💾',
  CacheDB: '🧊',
  Datawarehouse: '📊',
  Platform: '🏗️',
  Attachment: '🔗',
  Strategy: '📋',
  Reactive: '🛡️',
  Incident: '⚠️',
}

export const CARD_TYPE_BADGE_COLORS: Record<string, string> = {
  Compute: '#42a5f5',
  Container: '#26c6da',
  Orchestrator: '#ab47bc',
  Serverless: '#66bb6a',
  'AI/ML': '#ef5350',
  Database: '#ffa726',
  NoSQL: '#8d6e63',
  CacheDB: '#78909c',
  Datawarehouse: '#5c6bc0',
  ObjectStorage: '#26a69a',
  Platform: '#7e57c2',
  Attachment: '#ec407a',
  Strategy: '#42a5f5',
  Reactive: '#66bb6a',
  Incident: '#ef5350',
}

export function getCardTypeIcon(cardType: string): string {
  return CARD_TYPE_ICONS[cardType] ?? '❓'
}

export function getCardTypeBadgeColor(cardType: string): string {
  return CARD_TYPE_BADGE_COLORS[cardType] ?? '#78909c'
}

const DATA_TYPES = new Set(['Database', 'NoSQL', 'ObjectStorage', 'CacheDB', 'Datawarehouse'])

/** Returns true if the card type is a DB/storage type (uses Yield instead of Throughput). */
export function isDataType(cardType: string): boolean {
  return DATA_TYPES.has(cardType)
}
