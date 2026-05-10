import { useState, useEffect, useCallback, useRef, useEffectEvent } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useCardStore } from '@/stores/cardStore'
import { playSE } from '@/lib/audio/audioManager'
import type { SESound } from '@/lib/audio/audioManager'
import type { ActionPerformedMessage, BattleStartEventData, TurnStartEventData } from '@/types/ws'
import type { PlayCardEventData } from '@kenyamaneko/overload-party-game-state'
import { useAnimationEffects } from './useAnimationEffects'
import { useBannerState } from './useBannerState'
import { useDrawAnimation } from './useDrawAnimation'

/** SE sound per action type (actions not listed here play no SE). */
const ACTION_SE: Partial<Record<string, SESound>> = {
  play_card: 'card_play',
  attack: 'attack',
  scale_up: 'scale_up',
  use_effect: 'use_effect',
  monetize: 'monetize',
  battle_start: 'battle_start',
  turn_start: 'turn_start',
}

/** Animation delay (ms) per action type. */
const ACTION_DELAYS: Record<string, number> = {
  attack: 2000,
  scale_up: 2000,
  use_effect: 2000,
  monetize: 2000,
  end_phase: 2000,
  discard_hand: 2000,
  battle_start: 3400,
  turn_start: 2100,
}

/** useBattleAnimations はバトルアニメーションキューを管理するフックです */
export function useBattleAnimations() {
  const queue = useGameStore((s) => s.actionQueue)
  const dequeue = useGameStore((s) => s.dequeueAction)
  const updateGameState = useGameStore((s) => s.updateGameState)
  const applyPendingState = useGameStore((s) => s.applyPendingState)
  const allCards = useCardStore((s) => s.allCards)

  const [isAnimating, setIsAnimating] = useState(false)
  const [currentAction, setCurrentAction] = useState<ActionPerformedMessage | null>(null)
  const processingRef = useRef(false)
  // 同一キュー処理中の再帰呼び出しを TDZ なしで扱うための参照。
  // useCallback の依存サイクルを切るために宣言と代入を分離する。
  const processNextRef = useRef<() => void>(() => {})

  const {
    events, enqueue, onComplete,
    shaking,
    hitIds, dyingIds,
    deployPreview, setDeployPreview,
    enqueueAttackEffects, findResource,
    clearTimers: clearEffectTimers,
  } = useAnimationEffects()

  const { battleStart, setBattleStart, turnBanner, setTurnBanner } = useBannerState()
  const { drawInfo, triggerDrawIfNeeded, clearTimers: clearDrawTimers } = useDrawAnimation()

  const processNext = useCallback(async () => {
    const q = useGameStore.getState().actionQueue
    if (q.length === 0 || processingRef.current) return

    processingRef.current = true
    const action = q[0]!
    setIsAnimating(true)
    setCurrentAction(action)

    const se = ACTION_SE[action.action_type]
    if (se) playSE(se)

    const delay = ACTION_DELAYS[action.action_type] ?? 500

    // ─── Banner events ───
    // バナー表示前に UI を更新するため、ステート更新を即座に適用
    if (action.action_type === 'battle_start' || action.action_type === 'turn_start') {
      triggerDrawIfNeeded(action.state)
      updateGameState(action.state)
    }

    if (action.action_type === 'battle_start') {
      const d = action.action_data as unknown as BattleStartEventData
      setBattleStart({
        myName: d.my_name ?? 'You',
        myLevel: d.my_level ?? 1,
        opponentName: d.opponent_name ?? '???',
        opponentLevel: d.opponent_level ?? null,
        matchType: d.match_type ?? 'npc',
      })
    } else if (action.action_type === 'turn_start') {
      const d = action.action_data as unknown as TurnStartEventData
      setTurnBanner({ isMyTurn: d.is_my_turn ?? false, turn: d.turn ?? 1 })
    }

    // ─── Enqueue visual effects based on action type ───
    if (action.action_type === 'attack') {
      enqueueAttackEffects({ action, findResource, allCards })
    }

    // ─── play_card: apply state first (for deploy animation), then show card detail ───
    if (action.action_type === 'play_card') {
      triggerDrawIfNeeded(action.state)
      updateGameState(action.state)
      // デプロイアニメーション（リング + パーティクル）の完了を待機
      await new Promise((r) => setTimeout(r, 700))
      // カード詳細プレビューを1秒間表示
      const d = action.action_data as unknown as PlayCardEventData
      if (d.cardId) {
        setDeployPreview({ cardId: d.cardId })
        await new Promise((r) => setTimeout(r, 1000))
        setDeployPreview(null)
      }
    } else {
      await new Promise((r) => setTimeout(r, delay))

      // 表示期間後にバナーをクリア
      if (action.action_type === 'battle_start') setBattleStart(null)
      if (action.action_type === 'turn_start') setTurnBanner(null)

      triggerDrawIfNeeded(action.state)
      updateGameState(action.state)
    }
    dequeue()
    setCurrentAction(null)
    processingRef.current = false

    // 次のアクションを処理するか完了
    const remaining = useGameStore.getState().actionQueue
    if (remaining.length > 0) {
      processNextRef.current()
    } else {
      setIsAnimating(false)
      applyPendingState()
    }
  }, [
    dequeue, updateGameState, applyPendingState, allCards,
    triggerDrawIfNeeded, findResource,
    enqueueAttackEffects, setBattleStart, setTurnBanner, setDeployPreview,
  ])

  // ref を最新の processNext に追従させる。
  // commit 後に同期で更新するため layout effect を用い、
  // 再帰呼び出し時点では常に最新版が呼ばれる。
  useEffect(() => {
    processNextRef.current = processNext
  }, [processNext])

  useEffect(() => {
    return () => {
      clearEffectTimers()
      clearDrawTimers()
    }
  }, [clearEffectTimers, clearDrawTimers])

  // queue 増加を契機にした processNext 実行は副作用呼び出しのみで完結するため
  // useEffectEvent でラップし effect 内の setState 警告を避ける。
  const startProcessing = useEffectEvent(() => {
    if (!processingRef.current) processNext()
  })

  useEffect(() => {
    if (queue.length > 0) startProcessing()
  }, [queue.length])

  return { isAnimating, currentAction, events, enqueue, onComplete, shaking, hitIds, dyingIds, battleStart, turnBanner, drawInfo, deployPreview }
}
