import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

type ButtonVariant = 'default' | 'primary' | 'danger' | 'success' | 'warning' | 'purple' | 'secondary' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'
type ButtonShape = 'default' | 'trap-r' | 'trap-l'

const variantAlias: Partial<Record<ButtonVariant, ButtonVariant>> = {
  secondary: 'default',
  ghost: 'default',
}

interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  shape?: ButtonShape
  isWide?: boolean
  isActive?: boolean
  isLoading?: boolean
  disabled?: boolean
  className?: string
  children: ReactNode
  type?: 'button' | 'submit' | 'reset'
  onClick?: () => void
}

/** Button は汎用ボタンコンポーネントです */
export function Button({
  variant = 'default',
  size = 'md',
  shape = 'default',
  isWide,
  isActive,
  isLoading,
  children,
  className = '',
  disabled,
  type = 'button',
  onClick,
}: ButtonProps) {
  const { t } = useTranslation()
  const resolved = variantAlias[variant] ?? variant

  const classes = [
    'op-btn',
    `op-btn-${size}`,
    `op-btn-${resolved}`,
    shape !== 'default' && `op-btn-${shape}`,
    isWide && 'w-full',
    isActive && 'animate-[btn-pulse_1.8s_ease-in-out_infinite]',
    className,
  ].filter(Boolean).join(' ')

  return (
    <motion.button
      whileTap={disabled || isLoading ? undefined : { scale: isWide ? 0.99 : 0.96 }}
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      onClick={onClick}
    >
      <div className="op-btn-border" />
      <span className="relative z-[1]">
        {isLoading ? (
          <span className="inline-flex items-center gap-2">
            <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
            {t('loading')}
          </span>
        ) : (
          children
        )}
      </span>
    </motion.button>
  )
}
