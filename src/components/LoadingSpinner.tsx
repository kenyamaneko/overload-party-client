interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
}

const sizeMap = {
  sm: 'size-5',
  md: 'size-8',
  lg: 'size-12',
} as const

/** LoadingSpinner はローディングスピナーを表示します */
export function LoadingSpinner({ size = 'md' }: LoadingSpinnerProps) {
  return (
    <div
      className={`${sizeMap[size]} animate-spin rounded-full border-2 border-op-primary/30 border-t-op-primary`}
      role="status"
      aria-label="Loading"
    />
  )
}
