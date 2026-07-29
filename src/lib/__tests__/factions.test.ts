import { describe, it, expect } from 'vitest'
import { FACTIONS } from '@kenyamaneko/overload-party-game-design-constants'
import { FACTION_DISPLAY, getFactionDisplay } from '../factions'
import type { FactionTheme } from '../factions'

const ALL_FACTIONS = [...FACTIONS] as const

const THEME_KEYS: (keyof FactionTheme)[] = [
  'primary', 'secondary', 'bg', 'border', 'glow', 'surface', 'tint',
]

const factionThemeKeyCases = ALL_FACTIONS.flatMap((faction) =>
  THEME_KEYS.map((key) => ({ faction, key })),
)

describe('陣営表示定義', () => {
  it.each(ALL_FACTIONS)('陣営 %s の定義が存在する', (faction) => {
    expect(FACTION_DISPLAY).toHaveProperty(faction)
  })

  it.each(ALL_FACTIONS)('陣営 %s の theme オブジェクトが存在する', (faction) => {
    expect(FACTION_DISPLAY[faction].theme).toBeDefined()
  })

  it.each(factionThemeKeyCases)('陣営 $faction の theme.$key が非空の文字列である', ({ faction, key }) => {
    const { theme } = FACTION_DISPLAY[faction]
    expect(theme[key]).toBeDefined()
    expect(typeof theme[key]).toBe('string')
    expect(theme[key].length).toBeGreaterThan(0)
  })

  it.each(ALL_FACTIONS)('陣営 %s の theme.primary が16進数カラーコードである', (faction) => {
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
