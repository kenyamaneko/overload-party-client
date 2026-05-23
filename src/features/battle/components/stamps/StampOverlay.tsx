import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStampStore } from '@/stores/stampStore'
import { getStampImageUrl } from '@/lib/assets/cardImage'
import { playSE } from '@/lib/audio/audioManager'

const DISPLAY_DURATION_MS = 2500

/** StampOverlay はスタンプ表示オーバーレイを管理します */
export function StampOverlay() {
  const activeStamp = useStampStore((s) => s.activeStamp)
  const sequence = useStampStore((s) => s.sequence)
  const clearStamp = useStampStore((s) => s.clearStamp)

  useEffect(() => {
    if (!activeStamp) return
    playSE('stamp')
    const timer = setTimeout(clearStamp, DISPLAY_DURATION_MS)
    return () => clearTimeout(timer)
  }, [activeStamp, clearStamp])

  return (
    <AnimatePresence>
      {activeStamp && (
        <motion.div
          key={`${activeStamp.playerNum}-${activeStamp.stampNo}-${sequence}`}
          className="fixed z-50 pointer-events-none flex items-center justify-center"
          style={{
            inset: 0,
            top: activeStamp.isOpponent ? '5%' : undefined,
            bottom: activeStamp.isOpponent ? undefined : '18%',
          }}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        >
          <img
            src={getStampImageUrl(activeStamp.stampNo)}
            alt={`stamp ${activeStamp.stampNo}`}
            style={{
              width: 'calc(var(--gw) * 0.28)',
              height: 'calc(var(--gw) * 0.28)',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 12px rgba(100,180,255,0.4))',
            }}
            draggable={false}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
