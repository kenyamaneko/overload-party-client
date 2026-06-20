import { type ReactNode } from 'react'

interface IconButtonProps {
  children: ReactNode
  onClick?: () => void
  label: string
  hasBadge?: boolean
}

/** IconButton はアイコンのみのボタンコンポーネントです */
export function IconButton({ children, onClick, label, hasBadge }: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="op-icon-btn"
    >
      {children}
      {hasBadge && (
        <div className="absolute top-1 right-1 w-[5px] h-[5px] rounded-full bg-op-error pointer-events-none" />
      )}
    </button>
  )
}
