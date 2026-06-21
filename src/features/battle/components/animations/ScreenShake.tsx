import type { ReactNode } from 'react'

interface ScreenShakeProps {
  isActive: boolean
  intensity?: number
  children: ReactNode
}

/**
 * Wrapper that applies a CSS screen-shake animation when `isActive` is true.
 * intensity controls the pixel displacement (default 6).
 */
export function ScreenShake({ isActive, intensity = 6, children }: ScreenShakeProps) {
  return (
    <div
      className="h-full"
      style={{
        animation: isActive ? 'screen-shake 0.4s ease-out' : 'none',
        '--si': `${intensity}px`,
      } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
