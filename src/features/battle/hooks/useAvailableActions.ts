import { useMemo } from 'react'
import { useGameStore } from '@/stores/gameStore'
import type { AvailableAction } from '@/types/game'

const EMPTY: AvailableAction[] = []

export function useAvailableActions() {
  const actions = useGameStore((s) => s.gameState?.my.available_actions) ?? EMPTY
  const turnControls = useGameStore((s) => s.turnControls)

  return useMemo(() => ({
    actions,

    canPlayCard: (handInstanceId: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'play_card' }> =>
          a.type === 'play_card' && a.hand_instance_id === handInstanceId,
      )
      return a ? { zones: a.valid_zones ?? [], targets: a.valid_targets ?? [], choiceOptions: a.choice_options } : null
    },

    canAttackWith: (sourceInstanceId: string): string[] => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'attack' }> =>
          a.type === 'attack' && a.source_instance_id === sourceInstanceId,
      )
      return a?.valid_targets ?? []
    },

    canScaleUp: (sourceInstanceId: string) => {
      const options = actions.filter(
        (a): a is Extract<AvailableAction, { type: 'scale_up' }> =>
          a.type === 'scale_up' && a.source_instance_id === sourceInstanceId,
      )
      return options.length > 0
        ? options.map((a) => ({ targetRank: a.target_rank, instanceFamily: a.instance_family, needsFamily: a.needs_family }))
        : null
    },

    canUseEffect: (sourceInstanceId: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'use_effect' }> =>
          a.type === 'use_effect' && a.source_instance_id === sourceInstanceId,
      )
      return a
        ? { targets: a.valid_targets ?? [], targetType: a.effect_target_type, requiredCount: a.required_count }
        : null
    },

    canMonetize: (sourceInstanceId: string): number => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'monetize' }> =>
          a.type === 'monetize' && a.source_instance_id === sourceInstanceId,
      )
      return a?.remaining_capacity ?? 0
    },

    canEndPhase: turnControls?.can_end_phase ?? false,

    discardRequired: turnControls?.discard_required ?? 0,

    isActionable: (instanceId: string): boolean =>
      actions.some(
        (a) =>
          ('hand_instance_id' in a && a.hand_instance_id === instanceId) ||
          ('source_instance_id' in a && a.source_instance_id === instanceId),
      ),
  }), [actions, turnControls])
}
