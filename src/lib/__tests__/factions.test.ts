import { describe, it, expect } from 'vitest'
import { FACTIONS } from '@kenyamaneko/overload-party-game-design-constants'
import { FACTION_DISPLAY, getFactionDisplay } from '../factions'
import type { FactionTheme } from '../factions'

const ALL_FACTIONS = [...FACTIONS] as const

const THEME_KEYS: (keyof FactionTheme)[] = [
  'primary', 'secondary', 'bg', 'border', 'glow', 'surface', 'tint',
]

const factionThemeKeyCases = ALL_FACTIONS.flatMap((faction) =>
  THEME_KEYS.map((key): [typeof ALL_FACTIONS[number], keyof FactionTheme] => [faction, key]),
)

describe('陣営表示定義', () => {
  it.each(ALL_FACTIONS)('陣営 %s の定義が存在する', (faction) => {
    expect(FACTION_DISPLAY).toHaveProperty(faction)
  })

  it.each(ALL_FACTIONS)('陣営 %s のテーマが定義されている', (faction) => {
    expect(FACTION_DISPLAY[faction].theme).toBeDefined()
  })

  it.each(factionThemeKeyCases)('陣営 %s のテーマの %s が空でない文字列で定義されている', (faction, key) => {
    const { theme } = FACTION_DISPLAY[faction]
    expect(theme[key]).toBeDefined()
    expect(typeof theme[key]).toBe('string')
    expect(theme[key].length).toBeGreaterThan(0)
  })

  it.each(ALL_FACTIONS)('陣営 %s のテーマの primary が16進数カラーコードである', (faction) => {
    expect(FACTION_DISPLAY[faction].theme.primary).toMatch(/^#[0-9a-f]{6}$/i)
  })
})

describe('陣営表示の取得', () => {
  it('既知の陣営 SHE のとき、その名前とテーマ色 primary を返す', () => {
    const display = getFactionDisplay('SHE')
    expect(display.name).toBe('SHE')
    expect(display.theme.primary).toBe('#ff9100')
  })

  it('未知の陣営のとき、Neutral の表示定義にフォールバックする', () => {
    const display = getFactionDisplay('NonExistent')
    expect(display).toEqual(FACTION_DISPLAY.Neutral)
  })
})

describe('陣営テーマ色の仕様適合', () => {
  const SPEC_COLORS: Record<string, { primary: string; bg: string; surface: string }> = {
    SHE: { primary: '#ff9100', bg: '#1a1208', surface: '#151005' },
    Tenki: { primary: '#2196f3', bg: '#0a1220', surface: '#080e1a' },
    Sugar: { primary: '#4caf50', bg: '#0c1a0e', surface: '#081009' },
    Tuners: { primary: '#ad1457', bg: '#1a080e', surface: '#15050a' },
    Neutral: { primary: '#9e9e9e', bg: '#141414', surface: '#111111' },
  }

  it.each(Object.entries(SPEC_COLORS))('陣営 %s の primary・bg・surface が仕様値と一致する', (faction, expected) => {
    const { theme } = FACTION_DISPLAY[faction as keyof typeof FACTION_DISPLAY]
    expect(theme.primary).toBe(expected.primary)
    expect(theme.bg).toBe(expected.bg)
    expect(theme.surface).toBe(expected.surface)
  })
})
