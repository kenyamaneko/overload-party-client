import type { ReactNode } from 'react'

/** AnimationEvent はバトルアニメーションイベントの型定義です */
export interface AnimationEvent {
  id: string
  type: 'card_play' | 'attack' | 'destroy' | 'scale_up'
  content: ReactNode
}

interface AnimationLayerProps {
  events: AnimationEvent[]
}

/**
 * Fixed overlay that renders active animation events.
 * Each event's content is responsible for calling its own onDone
 * (which removes it from the events list via useBattleAnimations.onComplete).
 */
export function AnimationLayer({ events }: AnimationLayerProps) {
  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {events.map((event) => (
        <div key={event.id} className="absolute inset-0 flex items-center justify-center">
          {event.content}
        </div>
      ))}
    </div>
  )
}
