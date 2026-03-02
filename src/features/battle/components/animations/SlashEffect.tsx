import { useEffect, useMemo } from 'react'

interface SlashEffectProps {
  onDone: () => void
}

/**
 * Three diagonal slash lines with a central impact flash.
 * Pure CSS animation — auto-removes after 200ms.
 */
export function SlashEffect({ onDone }: SlashEffectProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 200)
    return () => clearTimeout(t)
  }, [onDone])

  const lines = useMemo(
    () => [
      { angle: -30, delay: 0 },
      { angle: 0, delay: 0.05 },
      { angle: 30, delay: 0.1 },
    ],
    [],
  )

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* Slash lines */}
      {lines.map((l, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            width: 160,
            height: 3,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.9) 30%, rgba(0,200,255,0.9) 70%, transparent 100%)',
            transform: `rotate(${l.angle}deg)`,
            animation: `slash-line 0.15s ease-out ${l.delay * 0.33}s forwards`,
            opacity: 0,
            filter: 'blur(0.5px)',
          }}
        />
      ))}

      {/* Impact flash */}
      <span
        className="absolute rounded-full"
        style={{
          width: 60,
          height: 60,
          background:
            'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(0,200,255,0.4) 50%, transparent 70%)',
          animation: 'impact-flash 0.1s ease-out forwards',
        }}
      />
    </div>
  )
}
