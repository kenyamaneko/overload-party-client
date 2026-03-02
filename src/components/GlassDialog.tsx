import { type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ── Types ───────────────────────────────────────────────

export interface GlassDialogAction {
  label: string
  variant: 'cancel' | 'confirm' | 'danger' | 'ok'
  onClick: () => void
}

interface GlassDialogProps {
  open: boolean
  onClose: () => void
  accent?: 'blue' | 'red' | 'yellow' | 'green'
  icon?: string
  title: string
  children?: ReactNode
  actions: GlassDialogAction[]
}

// ── Accent colors ───────────────────────────────────────

const ACCENT_COLORS = {
  blue: '#64b5f6',
  red: '#ef5350',
  yellow: '#ffd740',
  green: '#4caf50',
} as const

// ── Button variant styles ───────────────────────────────

const BTN_STYLES: Record<GlassDialogAction['variant'], { bg: string; border: string; color: string; hoverBg: string; hoverShadow: string }> = {
  cancel: {
    bg: 'rgba(255,255,255,0.05)',
    border: 'rgba(255,255,255,0.08)',
    color: '#6a6b80',
    hoverBg: 'rgba(255,255,255,0.08)',
    hoverShadow: 'none',
  },
  confirm: {
    bg: 'rgba(100,181,246,0.15)',
    border: 'rgba(100,181,246,0.25)',
    color: '#64b5f6',
    hoverBg: 'rgba(100,181,246,0.22)',
    hoverShadow: '0 0 16px rgba(100,181,246,0.1)',
  },
  danger: {
    bg: 'rgba(239,83,80,0.15)',
    border: 'rgba(239,83,80,0.25)',
    color: '#ef5350',
    hoverBg: 'rgba(239,83,80,0.22)',
    hoverShadow: '0 0 16px rgba(239,83,80,0.1)',
  },
  ok: {
    bg: 'rgba(76,175,80,0.15)',
    border: 'rgba(76,175,80,0.25)',
    color: '#4caf50',
    hoverBg: 'rgba(76,175,80,0.22)',
    hoverShadow: '0 0 16px rgba(76,175,80,0.1)',
  },
}

// ── Main component ──────────────────────────────────────

export function GlassDialog({ open, onClose, accent = 'blue', icon, title, children, actions }: GlassDialogProps) {
  const accentColor = ACCENT_COLORS[accent]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ padding: 20 }}
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.4)' }} />

          {/* Dialog */}
          <motion.div
            initial={{ scale: 0.95, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 10, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="relative w-[340px] overflow-hidden"
            style={{
              background: 'rgba(28,30,46,0.75)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 16,
              boxShadow: '0 20px 60px rgba(0,0,0,0.4), 0 0 1px rgba(255,255,255,0.1) inset',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Accent line */}
            <div
              style={{
                height: 2,
                background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
              }}
            />

            {/* Body */}
            <div style={{ padding: '24px 22px 20px' }}>
              {icon && (
                <div style={{ fontSize: 28, marginBottom: 14 }}>{icon}</div>
              )}
              <div
                style={{
                  fontFamily: "'Noto Sans JP', sans-serif",
                  fontSize: 16,
                  fontWeight: 900,
                  color: '#fff',
                  marginBottom: children ? 8 : 0,
                  lineHeight: 1.4,
                }}
              >
                {title}
              </div>
              {children}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 8, padding: '0 22px 20px' }}>
              {actions.map((action) => {
                const s = BTN_STYLES[action.variant]
                return (
                  <motion.button
                    key={action.label}
                    whileTap={{ scale: 0.97 }}
                    onClick={action.onClick}
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      borderRadius: 10,
                      fontFamily: "'Noto Sans JP', sans-serif",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'center',
                      background: s.bg,
                      border: `1px solid ${s.border}`,
                      color: s.color,
                      transition: 'background 0.2s ease, box-shadow 0.2s ease',
                    }}
                    onPointerEnter={(e) => {
                      e.currentTarget.style.background = s.hoverBg
                      e.currentTarget.style.boxShadow = s.hoverShadow
                    }}
                    onPointerLeave={(e) => {
                      e.currentTarget.style.background = s.bg
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  >
                    {action.label}
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ── Sub-components ──────────────────────────────────────

/** Description text block inside GlassDialog. */
export function GlassDialogText({ children }: { children: ReactNode }) {
  return (
    <p
      style={{
        fontFamily: "'Noto Sans JP', sans-serif",
        fontSize: 13,
        lineHeight: 1.8,
        color: 'rgba(200,200,210,0.8)',
        marginBottom: 6,
      }}
    >
      {children}
    </p>
  )
}

/** Detail row with label-value pairs. */
export function GlassDialogDetail({ items }: { items: { label: string; value: string; color?: string }[] }) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 16,
        padding: '10px 14px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.04)',
        borderRadius: 8,
        marginTop: 12,
      }}
    >
      {items.map((item) => (
        <div
          key={item.label}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <span style={{ fontSize: 8, letterSpacing: 1.5, color: '#6a6b80' }}>
            {item.label}
          </span>
          <span style={{ fontSize: 14, fontWeight: 800, color: item.color ?? '#c8c8d0' }}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Card preview inside GlassDialog (for deploy/attack confirmations). */
export function GlassDialogCardPreview({
  icon,
  iconBg,
  iconBorder,
  name,
  sub,
  stats,
}: {
  icon: string
  iconBg: string
  iconBorder: string
  name: string
  sub: string
  stats?: { label: string; color: string }[]
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 14px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.04)',
        borderRadius: 8,
        marginTop: 12,
      }}
    >
      <div
        style={{
          fontSize: 28,
          width: 44,
          height: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          flexShrink: 0,
          background: iconBg,
          border: `1px solid ${iconBorder}`,
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontFamily: "'Noto Sans JP', sans-serif",
            fontSize: 13,
            fontWeight: 700,
            color: '#fff',
          }}
        >
          {name}
        </div>
        <div style={{ fontSize: 9, color: '#6a6b80', marginTop: 1 }}>{sub}</div>
        {stats && stats.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            {stats.map((s) => (
              <span key={s.label} style={{ fontSize: 9, fontWeight: 700, color: s.color }}>
                {s.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
