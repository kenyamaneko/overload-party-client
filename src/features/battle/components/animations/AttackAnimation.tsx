import { useState, useCallback } from 'react'
import { SlashEffect } from './SlashEffect'
import { DamageNumber } from './DamageNumber'

interface AttackAnimationProps {
  damage: number
  onDone?: () => void
}

/**
 * Composite attack animation: slash lines + impact flash + floating damage number.
 * The component auto-signals completion when all sub-effects finish.
 */
export function AttackAnimation({ damage, onDone }: AttackAnimationProps) {
  const [isSlashDone, setIsSlashDone] = useState(false)
  const [isDamageDone, setIsDamageDone] = useState(false)

  const handleSlashDone = useCallback(() => {
    setIsSlashDone(true)
  }, [])

  const handleDamageDone = useCallback(() => {
    setIsDamageDone(true)
    onDone?.()
  }, [onDone])

  return (
    <div className="absolute inset-0 pointer-events-none">
      {!isSlashDone && <SlashEffect onDone={handleSlashDone} />}
      {!isDamageDone && <DamageNumber value={damage} onDone={handleDamageDone} />}
    </div>
  )
}
