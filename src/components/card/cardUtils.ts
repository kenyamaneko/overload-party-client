/**
 * cardUtils.ts
 * CardDefinition → CardSVGData 変換ユーティリティ
 *
 * ゲームデータの CardDefinition を CardSVG コンポーネントが受け取る形式に変換する。
 */

import type { CardDefinition, ComputeStats } from '@kenyamaneko/overload-party-api-card'
import type { CardStats } from '@/types/card'
import type { DeployedResource } from '@/types/game'
import type { StatsType, CardEffect, Faction } from './CardSVG'

// -------------------------------------------------- DB系タイプ判定 ---

// game-design-constants で card_type は 7 値 union に縮約され、
// 旧 Database / ObjectStorage / CacheDB は subtype フィールドへ移動した。
const DB_SUBTYPES = new Set(['Database', 'ObjectStorage', 'CacheDB'])

/** isDBType はカードが DB/ストレージ系か (card_type=DataResource かつ DB 系 subtype) を判定します */
export function isDBType(cardType: string, subtype?: string): boolean {
  if (cardType !== 'DataResource') return false
  if (subtype === undefined) return false
  return DB_SUBTYPES.has(subtype)
}

// -------------------------------------------------- statsType 判定 ---

const ATTACH_CARD_TYPES = new Set(['Attachment'])
const NO_STATS_CARD_TYPES = new Set(['Strategy', 'Platform', 'Reactive', 'Incident'])

/** resolveStatsType はカードタイプに応じたステータス表示種別を返します */
export function resolveStatsType(cardType: string): StatsType {
  if (NO_STATS_CARD_TYPES.has(cardType)) return 'none'
  if (ATTACH_CARD_TYPES.has(cardType)) return 'attach'
  return 'full'
}

// -------------------------------------------------- label 解決 ---

export function resolveLabel(card: CardDefinition): string {
  return card.resource_label || card.card_type
}

// ------------------------------------------ CardStats narrow ---

// openapi-typescript は stats を `{[key: string]: unknown}` (RawMessage) として
// 公開する。client 側で ComputeStats / DataStats union に narrow するための型ガード。
function isComputeStats(stats: CardStats): stats is ComputeStats {
  return 'throughput' in stats
}

/** narrowStats は opaque stats を ComputeStats | DataStats union として検証・narrow します */
function narrowStats(stats: { [key: string]: unknown }): CardStats {
  const hasThroughput = typeof stats.throughput === 'number'
  const hasYield = typeof stats.yield === 'number'
  if (!hasThroughput && !hasYield) {
    throw new Error('stats must have either throughput (Compute) or yield (Data) field')
  }
  if (typeof stats.availability !== 'number') {
    throw new Error('stats.availability must be a number')
  }
  if (typeof stats.maintenance_cost !== 'number') {
    throw new Error('stats.maintenance_cost must be a number')
  }
  if (typeof stats.sla_penalty !== 'number') {
    throw new Error('stats.sla_penalty must be a number')
  }
  return stats as unknown as CardStats
}

// ------------------------------------------ effect_text パーサ ---
// "**タイトル:** 本文" 形式を {title, body} に分解する

const EFFECT_TITLE_RE = /^\*\*(.+?):\*\*\s*([\s\S]*)$/

/** parseEffectText はエフェクトテキストをタイトルと本文に分解します */
export function parseEffectText(effectText: string): CardEffect[] {
  if (!effectText || effectText === '—') {
    return [{ title: null, body: '—' }]
  }
  const match = effectText.match(EFFECT_TITLE_RE)
  if (match) {
    return [{ title: match[1]!.trim(), body: match[2]!.trim() }]
  }
  return [{ title: null, body: effectText.trim() }]
}

// ------------------------------------------ Faction マッピング ---

const FACTION_TO_SVG: Record<string, Faction> = {
  SHE: 'SHE',
  Tenki: 'Tenki',
  Sugar: 'Sugar',
  Tuners: 'Tuners',
  Neutral: 'Neutral',
}

function toFaction(faction: string): Faction {
  return FACTION_TO_SVG[faction] ?? 'Neutral'
}

// ------------------------------------------ メイン変換関数 ---

export interface CardSVGData {
  id: string
  name: string
  label: string
  faction: Faction
  resizable: boolean
  elastic: boolean
  statsType: StatsType
  isDB: boolean
  tp: number
  av: number
  maintenance: number
  sla: number
  deploy: number
  effects: CardEffect[]
}

/** toCardSVGData は CardDefinition を CardSVG コンポーネント用データに変換します */
export function toCardSVGData(card: CardDefinition): CardSVGData {
  const isDB = isDBType(card.card_type, card.subtype)
  const statsType = resolveStatsType(card.card_type)
  // openapi schema では effect_text は optional だが、UI では空文字を no-effect として扱う。
  const effects = parseEffectText(card.effect_text ?? '')
  const stats = narrowStats(card.stats)

  let tp: number
  let av: number
  let maintenance: number
  let sla: number

  if (isComputeStats(stats)) {
    tp = stats.throughput
    av = stats.availability
    maintenance = stats.maintenance_cost
    sla = stats.sla_penalty
  } else {
    tp = stats.yield
    av = stats.availability
    maintenance = stats.maintenance_cost
    sla = stats.sla_penalty
  }

  return {
    id: card.card_id,
    name: card.card_name,
    label: resolveLabel(card),
    faction: toFaction(card.faction),
    resizable: card.resizable,
    elastic: card.elastic,
    statsType,
    isDB,
    tp,
    av,
    maintenance,
    sla,
    deploy: card.deploy_turns,
    effects,
  }
}

// ------------------------------------------ ライブステータス上書き ---

export function overrideWithDeployed(data: CardSVGData, res: DeployedResource): CardSVGData {
  return {
    ...data,
    tp: data.isDB ? (res.currentYield ?? 0) : (res.currentTP ?? 0),
    av: res.currentAV,
  }
}

// ------------------------------------------ 全カードの maxTp/maxAv ---

export function calcMaxStats(cards: CardDefinition[]): { maxTp: number; maxAv: number } {
  let maxTp = 1
  let maxAv = 1
  for (const c of cards) {
    const stats = narrowStats(c.stats)
    const tp = isComputeStats(stats) ? stats.throughput : stats.yield
    const av = stats.availability
    if (tp > maxTp) maxTp = tp
    if (av > maxAv) maxAv = av
  }
  return { maxTp, maxAv }
}
