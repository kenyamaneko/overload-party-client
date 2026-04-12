import { useMemo } from 'react'
import { useGameStore } from '@/stores/gameStore'
import type { AvailableAction } from '@/types/game'

const EMPTY: AvailableAction[] = []

/** useAvailableActions は現在実行可能なアクション一覧を算出するフックです */
export function useAvailableActions() {
  const actions = useGameStore((s) => s.gameState?.myView.availableActions) ?? EMPTY
  const turnControls = useGameStore((s) => s.turnControls)

  return useMemo(() => ({
    actions,

    canPlayCard: (handInstanceID: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'play_card' }> =>
          a.type === 'play_card' && a.handInstanceID === handInstanceID,
      )
      return a ? { zones: a.validZones ?? [], targets: a.validTargets ?? [], choiceOptions: a.choiceOptions } : null
    },

    canAttackWith: (sourceInstanceID: string): string[] => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'attack' }> =>
          a.type === 'attack' && a.sourceInstanceID === sourceInstanceID,
      )
      return a?.validTargets ?? []
    },

    canScaleUp: (sourceInstanceID: string) => {
      const options = actions.filter(
        (a): a is Extract<AvailableAction, { type: 'scale_up' }> =>
          a.type === 'scale_up' && a.sourceInstanceID === sourceInstanceID,
      )
      return options.length > 0
        ? options.map((a) => ({ targetRank: a.targetRank, instanceFamily: a.instanceFamily, needsFamily: a.needsFamily }))
        : null
    },

    canUseEffect: (sourceInstanceID: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'use_effect' }> =>
          a.type === 'use_effect' && a.sourceInstanceID === sourceInstanceID,
      )
      return a
        ? { targets: a.validTargets ?? [], targetType: a.effectTargetType, requiredCount: a.requiredCount }
        : null
    },

    canMonetize: (sourceInstanceID: string): number => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'monetize' }> =>
          a.type === 'monetize' && a.sourceInstanceID === sourceInstanceID,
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
