import { useState, useCallback } from 'react'
import { DestroyEffect } from './DestroyEffect'

interface DestroyAnimationProps {
  cardName: string
  color: string
  onDone?: () => void
}

/**
 * Composite destroy animation: explosion particles + shockwave + "DESTROYED" label.
 * Auto-signals completion after the effect finishes.
 */
export function DestroyAnimation({ cardName, color, onDone }: DestroyAnimationProps) {
  const [isEffectDone, setIsEffectDone] = useState(false)

  const handleEffectDone = useCallback(() => {
    setIsEffectDone(true)
    onDone?.()
  }, [onDone])

  return (
    <div className="absolute inset-0 pointer-events-none">
      {!isEffectDone && <DestroyEffect color={color} onDone={handleEffectDone} />}

      {/* "DESTROYED" text overlay */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="text-center"
          style={{ animation: 'destroy-label 0.35s ease-out forwards' }}
        >
          <div
            className="font-black text-op-error"
            style={{
              fontSize: 28,
              textShadow: '0 0 20px rgba(255,68,68,0.6)',
              letterSpacing: 4,
            }}
          >
            DESTROYED
          </div>
          <div className="text-op-text/50 text-sm mt-1">{cardName}</div>
        </div>
      </div>
    </div>
  )
}
