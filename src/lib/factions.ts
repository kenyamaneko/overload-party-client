import { SELECTABLE_FACTIONS } from '@kenyamaneko/overload-party-game-design-constants'
import type { FactionId } from '@kenyamaneko/overload-party-game-design-constants'

export type FactionKey = FactionId | 'Neutral'

export interface FactionTheme {
  primary: string
  secondary: string
  bg: string
  border: string
  glow: string
  surface: string
  tint: string
}

export interface FactionDisplay {
  name: string
  color: string
  bgClass: string
  gradient: string
  border: string
  description: string
  theme: FactionTheme
}

/** FACTION_DISPLAY は各ファクションの表示設定マップです */
export const FACTION_DISPLAY: Record<FactionKey, FactionDisplay> = {
  SHE: {
    name: 'SHE',
    color: 'var(--color-faction-she)',
    bgClass: 'bg-faction-she',
    gradient: 'linear-gradient(135deg, #1a5276 0%, #0e86d4 50%, #21c8f6 100%)',
    border: 'rgba(33, 200, 246, 0.5)',
    description: 'Those connecting the world through the heat of logistics.',
    theme: {
      primary: '#ff9100', secondary: '#ffb74d',
      bg: '#1a1208', border: '#3d2e0a',
      glow: 'rgba(255,145,0,0.15)', surface: '#151005',
      tint: 'rgba(255,145,0,0.06)',
    },
  },
  Tenki: {
    name: '天気使い',
    color: 'var(--color-faction-tenki)',
    bgClass: 'bg-faction-tenki',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #059669 50%, #34d399 100%)',
    border: 'rgba(52, 211, 153, 0.5)',
    description: 'Those protecting peace through weather barriers.',
    theme: {
      primary: '#2196f3', secondary: '#64b5f6',
      bg: '#0a1220', border: '#0e2a4d',
      glow: 'rgba(33,150,243,0.12)', surface: '#080e1a',
      tint: 'rgba(33,150,243,0.06)',
    },
  },
  Sugar: {
    name: 'しゅがーらぼ',
    color: 'var(--color-faction-sugar)',
    bgClass: 'bg-faction-sugar',
    gradient: 'linear-gradient(135deg, #5b21b6 0%, #8b5cf6 50%, #c084fc 100%)',
    border: 'rgba(192, 132, 252, 0.5)',
    description: 'Those replacing despair with creative playfulness.',
    theme: {
      primary: '#4caf50', secondary: '#81c784',
      bg: '#0c1a0e', border: '#1b3d1e',
      glow: 'rgba(76,175,80,0.12)', surface: '#081009',
      tint: 'rgba(76,175,80,0.06)',
    },
  },
  Tuners: {
    name: '調律部',
    color: 'var(--color-faction-tuners)',
    bgClass: 'bg-faction-tuners',
    gradient: 'linear-gradient(135deg, #7b341e 0%, #e8590c 50%, #ffa94d 100%)',
    border: 'rgba(255, 169, 77, 0.5)',
    description: 'Those moving souls through perfect harmony.',
    theme: {
      primary: '#ad1457', secondary: '#e06090',
      bg: '#1a080e', border: '#3d0a1e',
      glow: 'rgba(173,20,87,0.15)', surface: '#15050a',
      tint: 'rgba(173,20,87,0.06)',
    },
  },
  Neutral: {
    name: 'Neutral',
    color: 'var(--color-faction-neutral)',
    bgClass: 'bg-op-text/30',
    gradient: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #64748b 100%)',
    border: 'rgba(100, 116, 139, 0.4)',
    description: '',
    theme: {
      primary: '#9e9e9e', secondary: '#bdbdbd',
      bg: '#141414', border: '#2e2e2e',
      glow: 'rgba(158,158,158,0.08)', surface: '#111111',
      tint: 'rgba(158,158,158,0.04)',
    },
  },
}

/** 表示情報付き選択可能ファクション一覧（ニュートラルを除く） */
export const SELECTABLE_FACTION_LIST = SELECTABLE_FACTIONS.map((id) => ({
  id,
  ...FACTION_DISPLAY[id],
}))

/** getFactionDisplay はファクション名から表示情報を取得します */
export function getFactionDisplay(faction: string): FactionDisplay {
  return FACTION_DISPLAY[faction as FactionKey] ?? FACTION_DISPLAY.Neutral
}
