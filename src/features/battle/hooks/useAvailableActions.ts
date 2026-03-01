import { useMemo } from 'react'
import { useGameStore } from '@/stores/gameStore'
import type { AvailableAction } from '@/types/game'

const EMPTY: AvailableAction[] = []

export function useAvailableActions() {
  const actions = useGameStore((s) => s.gameState?.available_actions) ?? EMPTY

  return useMemo(() => ({
    actions,

    canPlayCard: (handInstanceId: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'play_card' }> =>
          a.type === 'play_card' && a.hand_instance_id === handInstanceId,
      )
      return a ? { zones: a.valid_zones ?? [], targets: a.valid_targets ?? [] } : null
    },

    canAttackWith: (sourceInstanceId: string): string[] => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'attack' }> =>
          a.type === 'attack' && a.source_instance_id === sourceInstanceId,
      )
      return a?.valid_targets ?? []
    },

    canScaleUp: (sourceInstanceId: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'scale_up' }> =>
          a.type === 'scale_up' && a.source_instance_id === sourceInstanceId,
      )
      return a ? { cost: a.cost, targetRank: a.target_rank, needsFamily: a.needs_family } : null
    },

    canActivateEffect: (sourceInstanceId: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'activate_effect' }> =>
          a.type === 'activate_effect' && a.source_instance_id === sourceInstanceId,
      )
      return a
        ? { targets: a.valid_targets ?? [], targetType: a.effect_target_type }
        : null
    },

    canDistributeDV: (sourceInstanceId: string): number => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'distribute_dv' }> =>
          a.type === 'distribute_dv' && a.source_instance_id === sourceInstanceId,
      )
      return a?.remaining_capacity ?? 0
    },

    canEndPhase: actions.some((a) => a.type === 'end_phase'),

    discardRequired:
      (
        actions.find(
          (a): a is Extract<AvailableAction, { type: 'discard_hand' }> =>
            a.type === 'discard_hand',
        ) as Extract<AvailableAction, { type: 'discard_hand' }> | undefined
      )?.required_count ?? 0,

    isActionable: (instanceId: string): boolean =>
      actions.some(
        (a) =>
          ('hand_instance_id' in a && a.hand_instance_id === instanceId) ||
          ('source_instance_id' in a && a.source_instance_id === instanceId),
      ),
  }), [actions])
}
