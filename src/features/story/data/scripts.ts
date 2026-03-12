/**
 * Script registry — maps scenarioId + language to raw .ks source text.
 *
 * Scripts are imported as raw strings via Vite's ?raw suffix.
 * Each scenario has a ja/ and en/ version.
 */

import introJa from './scripts/ja/intro.ks?raw'
import introEn from './scripts/en/intro.ks?raw'

const SCRIPTS: Record<string, Record<string, string>> = {
  intro: {
    ja: introJa,
    en: introEn,
  },
}

export function getScript(scenarioId: string, lang: string): string | null {
  const scenario = SCRIPTS[scenarioId]
  if (!scenario) return null
  return scenario[lang] ?? scenario['ja'] ?? null
}
