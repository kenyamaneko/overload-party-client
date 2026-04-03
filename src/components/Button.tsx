import { type ReactNode, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

type ButtonVariant = 'default' | 'primary' | 'danger' | 'success' | 'warning' | 'purple' | 'secondary' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'
type ButtonShape = 'default' | 'trap-r' | 'trap-l'

const clipPaths = {
  sm: 'polygon(5px 0%, 100% 0%, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0% 100%, 0% 5px)',
  md: 'polygon(8px 0%, 100% 0%, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0% 100%, 0% 8px)',
  lg: 'polygon(12px 0%, 100% 0%, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0% 100%, 0% 12px)',
  'trap-r': 'polygon(0% 0%, calc(100% - 14px) 0%, 100% 100%, 0% 100%)',
  'trap-l': 'polygon(14px 0%, 100% 0%, 100% 100%, 0% 100%)',
} as const

const variantStyles: Record<ButtonVariant, { bg: string; color: string; hoverBg: string; hoverColor: string; border: string; hoverBorder: string; flash: string; ripple: string }> = {
  default: { bg: '#12131f', color: '#6a7299', hoverBg: '#1a1b2e', hoverColor: '#9ba3cc', border: '#1e1f35', hoverBorder: '#3a3d6a', flash: 'rgba(255,255,255,0.06)', ripple: 'rgba(255,255,255,0.08)' },
  primary: { bg: '#101828', color: '#a3d6ff', hoverBg: '#162035', hoverColor: '#c8e8ff', border: 'rgba(163,214,255,0.2)', hoverBorder: 'rgba(163,214,255,0.5)', flash: 'rgba(163,214,255,0.12)', ripple: 'rgba(163,214,255,0.2)' },
  danger:  { bg: '#1e0f13', color: '#f7768e', hoverBg: '#2a1218', hoverColor: '#ff9aad', border: 'rgba(247,118,142,0.2)', hoverBorder: 'rgba(247,118,142,0.5)', flash: 'rgba(247,118,142,0.14)', ripple: 'rgba(247,118,142,0.25)' },
  success: { bg: '#0e1a0e', color: '#9ece6a', hoverBg: '#122012', hoverColor: '#b8e88a', border: 'rgba(158,206,106,0.2)', hoverBorder: 'rgba(158,206,106,0.5)', flash: 'rgba(158,206,106,0.12)', ripple: 'rgba(158,206,106,0.2)' },
  warning: { bg: '#1e1608', color: '#e0af68', hoverBg: '#281c0a', hoverColor: '#f0c880', border: 'rgba(224,175,104,0.2)', hoverBorder: 'rgba(224,175,104,0.5)', flash: 'rgba(224,175,104,0.12)', ripple: 'rgba(224,175,104,0.2)' },
  purple:  { bg: '#150f1e', color: '#b388ff', hoverBg: '#1c1428', hoverColor: '#caa8ff', border: 'rgba(179,136,255,0.2)', hoverBorder: 'rgba(179,136,255,0.5)', flash: 'rgba(179,136,255,0.12)', ripple: 'rgba(179,136,255,0.2)' },
  // Aliases for backward compatibility
  get secondary() { return this.default },
  get ghost() { return this.default },
}

const sizeStyles: Record<ButtonSize, { fontSize: string; padding: string; letterSpacing: string }> = {
  sm: { fontSize: '9px', padding: '5px 10px', letterSpacing: '1px' },
  md: { fontSize: '11px', padding: '9px 16px', letterSpacing: '1.5px' },
  lg: { fontSize: '13px', padding: '14px 24px', letterSpacing: '2.5px' },
}

interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  shape?: ButtonShape
  wide?: boolean
  active?: boolean
  isLoading?: boolean
  disabled?: boolean
  className?: string
  children: ReactNode
  type?: 'button' | 'submit' | 'reset'
  onClick?: () => void
}

export function Button({
  variant = 'default',
  size = 'md',
  shape = 'default',
  wide,
  active,
  isLoading,
  children,
  className = '',
  disabled,
  type = 'button',
  onClick,
}: ButtonProps) {
  const { t } = useTranslation()
  const flashRef = useRef<HTMLDivElement>(null)
  const borderRef = useRef<HTMLDivElement>(null)
  const v = variantStyles[variant]
  const s = sizeStyles[size]

  const clipPath = shape === 'default' ? clipPaths[size] : clipPaths[shape]
  const extraPadding = shape === 'trap-r' ? { paddingRight: '24px' } : shape === 'trap-l' ? { paddingLeft: '24px' } : {}

  const spawnRipple = useCallback((clientX: number, clientY: number, rect: DOMRect) => {
    const flash = flashRef.current
    if (!flash) return
    const sz = 260
    const x = clientX - rect.left
    const y = clientY - rect.top
    const ripple = document.createElement('div')
    ripple.style.cssText = `position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;background:${v.ripple};left:${x - sz / 2}px;top:${y - sz / 2}px;transform:scale(0);opacity:0.4;transition:transform 0.45s ease-out,opacity 0.45s ease-out;pointer-events:none;`
    flash.appendChild(ripple)
    requestAnimationFrame(() => {
      ripple.style.transform = 'scale(1)'
      ripple.style.opacity = '0'
    })
    setTimeout(() => ripple.remove(), 480)
  }, [v.ripple])

  const handlePointerDown = useCallback((clientX: number, clientY: number, rect: DOMRect) => {
    spawnRipple(clientX, clientY, rect)
    if (flashRef.current) flashRef.current.style.background = v.flash
  }, [spawnRipple, v.flash])

  const clearFlash = useCallback(() => {
    if (flashRef.current) flashRef.current.style.background = 'rgba(255,255,255,0)'
  }, [])

  return (
    <motion.button
      whileTap={disabled || isLoading ? undefined : { scale: wide ? 0.99 : 0.96 }}
      type={type}
      className={`relative inline-flex items-center justify-center gap-1.5 font-bold uppercase outline-none cursor-pointer select-none ${wide ? 'w-full' : ''} ${active ? 'animate-[btn-pulse_1.8s_ease-in-out_infinite]' : ''} ${disabled || isLoading ? 'opacity-30 !cursor-not-allowed pointer-events-none' : ''} ${className}`}
      style={{
        clipPath,
        background: v.bg,
        color: v.color,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: s.fontSize,
        letterSpacing: s.letterSpacing,
        padding: s.padding,
        WebkitTapHighlightColor: 'transparent',
        transition: 'background 0.15s, color 0.15s',
        ...extraPadding,
      }}
      disabled={disabled || isLoading}
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = v.hoverBg
        e.currentTarget.style.color = v.hoverColor
        if (borderRef.current) borderRef.current.style.borderColor = v.hoverBorder
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = v.bg
        e.currentTarget.style.color = v.color
        if (borderRef.current) borderRef.current.style.borderColor = v.border
        clearFlash()
      }}
      onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())}
      onMouseUp={clearFlash}
      onTouchStart={(e) => {
        const touch = e.touches[0]
        if (!touch) return
        handlePointerDown(touch.clientX, touch.clientY, e.currentTarget.getBoundingClientRect())
      }}
      onTouchEnd={clearFlash}
    >
      {/* Border overlay */}
      <div
        ref={borderRef}
        className="absolute inset-0 pointer-events-none"
        style={{ clipPath, border: `1px solid ${v.border}`, transition: 'border-color 0.15s' }}
      />
      {/* Flash/ripple layer */}
      <div
        ref={flashRef}
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{ transition: 'background 0.08s' }}
      />
      {/* Content */}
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
