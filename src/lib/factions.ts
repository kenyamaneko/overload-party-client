import { SELECTABLE_FACTIONS } from '@/generated/constants'
import type { FactionId } from '@/generated/constants'

export type FactionKey = FactionId | 'neutral'

export interface FactionDisplay {
  name: string
  color: string
  bgClass: string
  gradient: string
  border: string
  description: string
}

export const FACTION_DISPLAY: Record<FactionKey, FactionDisplay> = {
  sws: {
    name: 'SWS',
    color: 'var(--color-faction-sws)',
    bgClass: 'bg-faction-sws',
    gradient: 'linear-gradient(135deg, #1a5276 0%, #0e86d4 50%, #21c8f6 100%)',
    border: 'rgba(33, 200, 246, 0.5)',
    description: 'Those connecting the world through the heat of logistics.',
  },
  aozora: {
    name: 'Aozora',
    color: 'var(--color-faction-aozora)',
    bgClass: 'bg-faction-aozora',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #059669 50%, #34d399 100%)',
    border: 'rgba(52, 211, 153, 0.5)',
    description: 'Those protecting peace through weather barriers.',
  },
  guruguru: {
    name: 'GuruGuru',
    color: 'var(--color-faction-guruguru)',
    bgClass: 'bg-faction-guruguru',
    gradient: 'linear-gradient(135deg, #5b21b6 0%, #8b5cf6 50%, #c084fc 100%)',
    border: 'rgba(192, 132, 252, 0.5)',
    description: 'Those replacing despair with creative playfulness.',
  },
  miracle: {
    name: 'Miracle',
    color: 'var(--color-faction-miracle)',
    bgClass: 'bg-faction-miracle',
    gradient: 'linear-gradient(135deg, #7b341e 0%, #e8590c 50%, #ffa94d 100%)',
    border: 'rgba(255, 169, 77, 0.5)',
    description: 'Those moving souls through perfect harmony.',
  },
  neutral: {
    name: 'Neutral',
    color: 'var(--color-faction-neutral)',
    bgClass: 'bg-op-text/30',
    gradient: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #64748b 100%)',
    border: 'rgba(100, 116, 139, 0.4)',
    description: '',
  },
}

/** Selectable factions with display info (excludes neutral) */
export const SELECTABLE_FACTION_LIST = SELECTABLE_FACTIONS.map((id) => ({
  id,
  ...FACTION_DISPLAY[id],
}))

export function getFactionDisplay(faction: string): FactionDisplay {
  return FACTION_DISPLAY[faction as FactionKey] ?? FACTION_DISPLAY.neutral
}
