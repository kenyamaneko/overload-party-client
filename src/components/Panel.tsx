import { type ReactNode, type CSSProperties } from 'react'

interface PanelProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
  edgeColor?: string
}

/** Panel はパネルコンポーネントです */
export function Panel({ children, className = '', style, edgeColor }: PanelProps) {
  return (
    <div className={`op-panel ${className}`} style={style}>
      {edgeColor && (
        <div
          className="absolute top-0 right-0 h-px pointer-events-none"
          style={{
            left: 12,
            background: `linear-gradient(90deg, ${edgeColor}, ${edgeColor}25, transparent)`,
            animation: 'edge-pulse 2s ease-in-out infinite',
          }}
        />
      )}
      {children}
    </div>
  )
}
