import type { ReactNode } from 'react'

interface ScreenShakeProps {
  active: boolean
  intensity?: number
  children: ReactNode
}

/**
 * Wrapper that applies a CSS screen-shake animation when `active` is true.
 * intensity controls the pixel displacement (default 6).
 */
export function ScreenShake({ active, intensity = 6, children }: ScreenShakeProps) {
  return (
    <div
      className="h-full"
      style={{
        animation: active ? 'screen-shake 0.4s ease-out' : 'none',
        '--si': `${intensity}px`,
      } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
