import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { getStampImageUrl } from '@/lib/assets/cardImage'

const STAMP_NOS = [1, 2, 3, 4, 5, 6]

interface StampPaletteProps {
  onSend: (stampNo: number) => void
}

/** StampPalette はスタンプ選択パレットを表示します */
export function StampPalette({ onSend }: StampPaletteProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="clip-xs text-xs text-op-text/50 hover:text-op-text px-2 py-1 transition-colors"
      >
        Stamp
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full mb-2 right-0 bg-op-bg-darker p-2 grid grid-cols-3 gap-1"
            style={{ clipPath: 'polygon(8px 0%, 100% 0%, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0% 100%, 0% 8px)' }}
          >
            <div
              className="absolute inset-0 pointer-events-none border border-op-primary/20"
              style={{ clipPath: 'polygon(8px 0%, 100% 0%, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0% 100%, 0% 8px)' }}
            />
            {STAMP_NOS.map((no) => (
              <button
                key={no}
                onClick={() => {
                  onSend(no)
                  setIsOpen(false)
                }}
                className="clip-xs hover:bg-op-primary/10 active:scale-95 transition-all"
              >
                <img
                  src={getStampImageUrl(no)}
                  alt={`stamp ${no}`}
                  className="w-14 h-14 object-contain"
                  loading="lazy"
                  draggable={false}
                />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
