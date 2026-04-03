import { type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ModalProps {
  isOpen: boolean
  onClose?: () => void
  children: ReactNode
  title?: string
}

const clipPath = 'polygon(12px 0%, 100% 0%, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0% 100%, 0% 12px)'

export function Modal({ isOpen, onClose, children, title }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(8,9,18,0.75)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 10, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="relative mx-4 max-w-sm w-full p-6 overflow-hidden"
            style={{ clipPath, background: '#1a1c30' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Border overlay */}
            <div className="absolute inset-0 pointer-events-none" style={{ clipPath, border: '1px solid #2e3260' }} />
            {/* Top edge */}
            <div
              className="absolute top-0 right-0 h-px pointer-events-none"
              style={{ left: 12, background: 'linear-gradient(90deg, rgba(122,162,247,0.6), rgba(122,162,247,0.15), transparent)', animation: 'edge-pulse 2s ease-in-out infinite' }}
            />
            {/* Corner decorations */}
            <div className="absolute top-0 left-0 pointer-events-none" style={{ width: 12, height: 12, borderTop: '1px solid rgba(122,162,247,0.3)', borderLeft: '1px solid rgba(122,162,247,0.3)' }} />
            <div className="absolute bottom-0 right-0 pointer-events-none" style={{ width: 12, height: 12, borderBottom: '1px solid rgba(122,162,247,0.15)', borderRight: '1px solid rgba(122,162,247,0.15)' }} />

            {title && (
              <h2 style={{ fontSize: 16, fontWeight: 800, color: '#a3d6ff', marginBottom: 16, letterSpacing: '1px' }}>
                {title}
              </h2>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
