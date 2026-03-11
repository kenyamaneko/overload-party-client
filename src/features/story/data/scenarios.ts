import type { ScenarioData } from '../types'
import { intro } from './intro'

const SCENARIOS: Record<string, ScenarioData> = {
  'intro': intro,
}

export function getScenario(id: string): ScenarioData | null {
  return SCENARIOS[id] ?? null
}
