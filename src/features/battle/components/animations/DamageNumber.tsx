import { useEffect } from 'react'

interface DamageNumberProps {
  value: number
  onDone: () => void
}

/**
 * Floating "-N" damage number that pops up and fades out.
 * Uses Orbitron-style monospace. Auto-removes after 350ms.
 */
export function DamageNumber({ value, onDone }: DamageNumberProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 350)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <span
        className="font-black"
        style={{
          fontSize: 36,
          color: '#ff4444',
          textShadow:
            '0 0 20px rgba(255,68,68,0.8), 0 0 40px rgba(255,68,68,0.4)',
          animation: 'dmg-float 0.35s ease-out forwards',
          fontFamily: 'monospace',
        }}
      >
        -{value}
      </span>
    </div>
  )
}
