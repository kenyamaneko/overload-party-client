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

const BTN_STYLES: Record<GlassDialogAction['variant'], { bg: string; border: string; color: string; hoverBg: string; hoverBorder: string }> = {
  cancel: {
    bg: '#12131f',
    border: '#1e1f35',
    color: '#6a6b80',
    hoverBg: '#1a1b2e',
    hoverBorder: '#3a3d6a',
  },
  confirm: {
    bg: '#101828',
    border: 'rgba(100,181,246,0.25)',
    color: '#64b5f6',
    hoverBg: '#162035',
    hoverBorder: 'rgba(100,181,246,0.5)',
  },
  danger: {
    bg: '#1e0f13',
    border: 'rgba(239,83,80,0.25)',
    color: '#ef5350',
    hoverBg: '#2a1218',
    hoverBorder: 'rgba(239,83,80,0.5)',
  },
  ok: {
    bg: '#0e1a0e',
    border: 'rgba(76,175,80,0.25)',
    color: '#4caf50',
    hoverBg: '#122012',
    hoverBorder: 'rgba(76,175,80,0.5)',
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
          className="fixed inset-0 z-50 flex items-center justify-center p-5"
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/75" />

          {/* Dialog */}
          <motion.div
            initial={{ scale: 0.95, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 10, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="relative w-[340px] overflow-hidden clip-btn bg-op-panel/90 backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Border overlay */}
            <div className="absolute inset-0 pointer-events-none clip-btn border-[3px] border-op-label" />

            {/* Accent top edge */}
            <div
              className="absolute top-0 right-0 h-px pointer-events-none animate-[edge-pulse_2s_ease-in-out_infinite]"
              style={{ left: 12, background: `linear-gradient(90deg, ${accentColor}, ${accentColor}40, transparent)` }}
            />

            {/* Corner decorations */}
            <div className="op-corner-tl" style={{ borderColor: `${accentColor}60` }} />
            <div className="op-corner-br" style={{ borderColor: `${accentColor}30` }} />

            {/* Body */}
            <div className="px-5.5 pt-6 pb-5">
              {icon && <div className="text-[28px] mb-3.5">{icon}</div>}
              <div className="text-base font-black text-white leading-snug" style={{ fontFamily: "'Noto Sans JP', sans-serif", marginBottom: children ? 8 : 0 }}>
                {title}
              </div>
              {children}
            </div>

            {/* Actions */}
            <div className="flex gap-2 px-5.5 pb-5">
              {actions.map((action) => {
                const s = BTN_STYLES[action.variant]
                return (
                  <motion.button
                    key={action.label}
                    whileTap={{ scale: 0.97 }}
                    onClick={action.onClick}
                    className="relative flex-1 clip-sm text-center text-[13px] font-bold cursor-pointer border-none outline-none transition-[background] duration-150"
                    style={{
                      padding: '12px 16px',
                      fontFamily: "'Noto Sans JP', sans-serif",
                      background: s.bg,
                      color: s.color,
                      WebkitTapHighlightColor: 'transparent',
                    }}
                    onPointerEnter={(e) => {
                      e.currentTarget.style.background = s.hoverBg
                      const border = e.currentTarget.querySelector<HTMLElement>('[data-dlg-border]')
                      if (border) border.style.borderColor = s.hoverBorder
                    }}
                    onPointerLeave={(e) => {
                      e.currentTarget.style.background = s.bg
                      const border = e.currentTarget.querySelector<HTMLElement>('[data-dlg-border]')
                      if (border) border.style.borderColor = s.border
                    }}
                  >
                    <div
                      data-dlg-border
                      className="absolute inset-0 pointer-events-none clip-sm transition-[border-color] duration-150"
                      style={{ border: `2px solid ${s.border}` }}
                    />
                    <span className="relative z-[1]">{action.label}</span>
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
    <p className="text-[13px] leading-[1.8] text-white/60 mb-1.5" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
      {children}
    </p>
  )
}

/** Detail row with label-value pairs. */
export function GlassDialogDetail({ items }: { items: { label: string; value: string; color?: string }[] }) {
  return (
    <div className="relative flex gap-4 clip-sm bg-white/3 mt-3" style={{ padding: '10px 14px' }}>
      <div className="absolute inset-0 pointer-events-none clip-sm border border-white/4" />
      {items.map((item) => (
        <div key={item.label} className="flex flex-col items-center gap-0.5">
          <span className="text-[8px] tracking-wider op-text-muted">{item.label}</span>
          <span className="text-sm font-extrabold" style={{ color: item.color ?? '#c8c8d0' }}>{item.value}</span>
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
    <div className="relative flex items-center gap-3 clip-sm bg-white/3 mt-3" style={{ padding: '10px 14px' }}>
      <div className="absolute inset-0 pointer-events-none clip-sm border border-white/4" />
      <div
        className="clip-sm shrink-0 flex items-center justify-center text-[28px] w-11 h-11"
        style={{ background: iconBg, border: `1px solid ${iconBorder}` }}
      >
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-[13px] font-bold text-white" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
          {name}
        </div>
        <div className="text-[9px] op-text-muted mt-px">{sub}</div>
        {stats && stats.length > 0 && (
          <div className="flex gap-2 mt-1">
            {stats.map((s) => (
              <span key={s.label} className="text-[9px] font-bold" style={{ color: s.color }}>{s.label}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
