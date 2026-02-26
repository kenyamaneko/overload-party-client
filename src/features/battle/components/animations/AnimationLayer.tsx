import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'

export interface AnimationEvent {
  id: string
  type: 'card_play' | 'attack' | 'destroy' | 'scale_up'
  content: ReactNode
}

interface AnimationLayerProps {
  events: AnimationEvent[]
  onComplete: (id: string) => void
}

export function AnimationLayer({ events, onComplete }: AnimationLayerProps) {
  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      <AnimatePresence>
        {events.map((event) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onAnimationComplete={() => onComplete(event.id)}
            className="absolute inset-0 flex items-center justify-center"
          >
            {event.content}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
