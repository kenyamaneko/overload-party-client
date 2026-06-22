import { useMemo } from 'react'
import { useGameStore } from '@/stores/gameStore'
import type { AvailableAction } from '@/types/game'

const EMPTY: AvailableAction[] = []

/** useAvailableActions は現在実行可能なアクション一覧を算出するフックです */
export function useAvailableActions() {
  // game-state v0.1.2 の AvailableAction は openapi 由来で type:string、全 variant field が optional
  // という opaque shape のため、client 側 discriminated union (types/game.ts) として narrow するために cast する
  const raw = useGameStore((s) => s.gameState?.myView.availableActions) ?? EMPTY
  const actions = raw as AvailableAction[]
  const turnControls = useGameStore((s) => s.turnControls)

  return useMemo(() => ({
    actions,

    canPlayCard: (handInstanceID: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'play_card' }> =>
          a.type === 'play_card' && 'handInstanceID' in a && a.handInstanceID === handInstanceID,
      )
      return a ? { zones: a.validZones ?? [], targets: a.validTargets ?? [], choiceOptions: a.choiceOptions } : null
    },

    canAttackWith: (sourceInstanceID: string): string[] => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'attack' }> =>
          a.type === 'attack' && 'sourceInstanceID' in a && a.sourceInstanceID === sourceInstanceID,
      )
      return a?.validTargets ?? []
    },

    canScaleUp: (sourceInstanceID: string) => {
      const options = actions.filter(
        (a): a is Extract<AvailableAction, { type: 'scale_up' }> =>
          a.type === 'scale_up' && 'sourceInstanceID' in a && a.sourceInstanceID === sourceInstanceID,
      )
      return options.length > 0
        ? options.map((a) => ({ targetRank: a.targetRank, instanceFamily: a.instanceFamily, needsFamily: a.needsFamily }))
        : null
    },

    canUseIgnition: (sourceInstanceID: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'use_ignition' }> =>
          a.type === 'use_ignition' && 'sourceInstanceID' in a && a.sourceInstanceID === sourceInstanceID,
      )
      return a
        ? { targets: a.validTargets ?? [], targetType: a.effectTargetType, requiredCount: a.requiredCount }
        : null
    },

    canMonetize: (sourceInstanceID: string): number => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'monetize' }> =>
          a.type === 'monetize' && 'sourceInstanceID' in a && a.sourceInstanceID === sourceInstanceID,
      )
      return a?.remainingCapacity ?? 0
    },

    canEndPhase: turnControls?.canEndPhase ?? false,

    discardRequired: turnControls?.discardRequired ?? 0,

    isActionable: (instanceID: string): boolean =>
      actions.some(
        (a) =>
          ('handInstanceID' in a && a.handInstanceID === instanceID) ||
          ('sourceInstanceID' in a && a.sourceInstanceID === instanceID),
      ),
  }), [actions, turnControls])
}
