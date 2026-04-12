/**
 * cardUtils.ts
 * CardDefinition → CardSVGData 変換ユーティリティ
 *
 * ゲームデータの CardDefinition を CardSVG コンポーネントが受け取る形式に変換する。
 */

import type { CardDefinition, CardStats, ComputeStats } from '@/types/card'
import type { DeployedResource } from '@/types/game'
import type { StatsType, CardEffect, Faction } from './CardSVG'

// -------------------------------------------------- DB系タイプ判定 ---

const DB_CARD_TYPES = new Set(['Database', 'ObjectStorage', 'CacheDB'])

/** isDBType はカードタイプが DB/ストレージ系かどうかを判定します */
export function isDBType(cardType: string): boolean {
  return DB_CARD_TYPES.has(cardType)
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

// ------------------------------------------ CardStats 型ガード ---

function isComputeStats(stats: CardStats): stats is ComputeStats {
  return 'throughput' in stats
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
  const isDB = isDBType(card.card_type)
  const statsType = resolveStatsType(card.card_type)
  const effects = parseEffectText(card.effect_text)

  let tp: number
  let av: number
  let maintenance: number
  let sla: number

  if (isComputeStats(card.stats)) {
    tp = card.stats.throughput
    av = card.stats.availability
    maintenance = card.stats.maintenance_cost
    sla = card.stats.sla_penalty
  } else {
    tp = card.stats.yield
    av = card.stats.availability
    maintenance = card.stats.maintenance_cost
    sla = card.stats.sla_penalty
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
    const tp = isComputeStats(c.stats) ? c.stats.throughput : c.stats.yield
    const av = c.stats.availability
    if (tp > maxTp) maxTp = tp
    if (av > maxAv) maxAv = av
  }
  return { maxTp, maxAv }
}
