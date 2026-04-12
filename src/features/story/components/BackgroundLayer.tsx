import { motion, AnimatePresence } from 'framer-motion'
import { assetUrl } from '@/lib/assets/assetUrl'

interface BackgroundLayerProps {
  src: string
  transition: 'fade' | 'none'
}

/** BackgroundLayer はストーリー画面の背景レイヤーを表示します */
export function BackgroundLayer({ src, transition }: BackgroundLayerProps) {
  const duration = transition === 'fade' ? 0.6 : 0

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={src}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration }}
        className="absolute inset-0 z-0"
      >
        <img
          src={assetUrl(src)}
          alt=""
          className="w-full h-full object-cover"
          draggable={false}
        />
        {/* Gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/60" />
      </motion.div>
    </AnimatePresence>
  )
}
