import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

const stamps = [
  { no: 1, label: 'Nice!' },
  { no: 2, label: 'GG' },
  { no: 3, label: 'Wait...' },
  { no: 4, label: 'Wow' },
  { no: 5, label: 'Thanks' },
  { no: 6, label: 'Oops' },
]

interface StampPaletteProps {
  onSend: (stampNo: number) => void
}

export function StampPalette({ onSend }: StampPaletteProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-xs text-op-text/50 hover:text-op-text px-2 py-1 rounded transition-colors"
      >
        Stamp
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full mb-2 right-0 bg-op-bg-darker border border-op-primary/20 rounded-lg p-2 grid grid-cols-3 gap-1 min-w-[180px]"
          >
            {stamps.map((stamp) => (
              <button
                key={stamp.no}
                onClick={() => {
                  onSend(stamp.no)
                  setIsOpen(false)
                }}
                className="text-xs text-op-text px-2 py-1.5 rounded hover:bg-op-primary/10 transition-colors"
              >
                {stamp.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
