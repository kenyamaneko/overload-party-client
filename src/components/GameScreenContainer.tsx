import type { CSSProperties, ReactNode } from 'react'
import { useGameSize } from '@/hooks/useGameSize'
import { GameSizeProvider } from '@/contexts/GameSizeContext'

interface GameScreenContainerProps {
  children: ReactNode
}

/** GameScreenContainer は 9:19.5 アスペクト比のゲーム画面コンテナです */
export function GameScreenContainer({ children }: GameScreenContainerProps) {
  const { width, height, ref } = useGameSize()

  return (
    <div
      ref={ref}
      style={{
        width: '100vw',
        height: '100dvh',
        background: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <GameSizeProvider value={width}>
        <div
          style={{
            width,
            height,
            '--gw': `${width}px`,
            '--card-w': `${width * 0.162}px`,
            '--card-h': `${width * 0.162 * 1.4}px`,
            paddingTop: 'env(safe-area-inset-top)',
            paddingBottom: 'env(safe-area-inset-bottom)',
            overflow: 'hidden',
            position: 'relative',
          } as CSSProperties}
        >
          {children}
        </div>
      </GameSizeProvider>
    </div>
  )
}
