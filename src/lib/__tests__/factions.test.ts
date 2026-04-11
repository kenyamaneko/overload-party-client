import { describe, it, expect } from 'vitest'
import { FACTIONS } from '@kenyamaneko/overload-party-game-design-constants'
import { FACTION_DISPLAY, getFactionDisplay } from '../factions'
import type { FactionTheme } from '../factions'

const ALL_FACTIONS = [...FACTIONS] as const

describe('FACTION_DISPLAY', () => {
  it.each(ALL_FACTIONS)('has entry for %s', (faction) => {
    expect(FACTION_DISPLAY).toHaveProperty(faction)
  })

  it.each(ALL_FACTIONS)('%s has a valid theme object', (faction) => {
    const { theme } = FACTION_DISPLAY[faction]
    expect(theme).toBeDefined()

    const keys: (keyof FactionTheme)[] = [
      'primary', 'secondary', 'bg', 'border', 'glow', 'surface', 'tint',
    ]
    for (const key of keys) {
      expect(theme[key]).toBeDefined()
      expect(typeof theme[key]).toBe('string')
      expect(theme[key].length).toBeGreaterThan(0)
    }
  })

  it.each(ALL_FACTIONS)('%s theme primary is a hex color', (faction) => {
    expect(FACTION_DISPLAY[faction].theme.primary).toMatch(/^#[0-9a-f]{6}$/i)
  })
})

describe('getFactionDisplay', () => {
  it('returns display for known faction', () => {
    const display = getFactionDisplay('SHE')
    expect(display.name).toBe('SHE')
    expect(display.theme.primary).toBe('#ff9100')
  })

  it('falls back to Neutral for unknown faction', () => {
    const display = getFactionDisplay('NonExistent')
    expect(display).toEqual(FACTION_DISPLAY.Neutral)
  })
})

describe('faction theme colors match spec', () => {
  const SPEC_COLORS: Record<string, { primary: string; bg: string; surface: string }> = {
    SHE: { primary: '#ff9100', bg: '#1a1208', surface: '#151005' },
    Tenki: { primary: '#2196f3', bg: '#0a1220', surface: '#080e1a' },
    Sugar: { primary: '#4caf50', bg: '#0c1a0e', surface: '#081009' },
    Tuners: { primary: '#ad1457', bg: '#1a080e', surface: '#15050a' },
    Neutral: { primary: '#9e9e9e', bg: '#141414', surface: '#111111' },
  }

  it.each(Object.entries(SPEC_COLORS))('%s has correct spec colors', (faction, expected) => {
    const { theme } = FACTION_DISPLAY[faction as keyof typeof FACTION_DISPLAY]
    expect(theme.primary).toBe(expected.primary)
    expect(theme.bg).toBe(expected.bg)
    expect(theme.surface).toBe(expected.surface)
  })
})
