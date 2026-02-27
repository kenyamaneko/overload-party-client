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
  const [slashDone, setSlashDone] = useState(false)
  const [damageDone, setDamageDone] = useState(false)

  const handleSlashDone = useCallback(() => {
    setSlashDone(true)
  }, [])

  const handleDamageDone = useCallback(() => {
    setDamageDone(true)
    onDone?.()
  }, [onDone])

  return (
    <div className="absolute inset-0 pointer-events-none">
      {!slashDone && <SlashEffect onDone={handleSlashDone} />}
      {!damageDone && <DamageNumber value={damage} onDone={handleDamageDone} />}
    </div>
  )
}
