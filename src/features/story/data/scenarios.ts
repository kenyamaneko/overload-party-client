import type { ScenarioData } from '../types'
import { uniIntro } from './uni-intro'

const SCENARIOS: Record<string, ScenarioData> = {
  'uni-intro': uniIntro,
}

export function getScenario(id: string): ScenarioData | null {
  return SCENARIOS[id] ?? null
}
