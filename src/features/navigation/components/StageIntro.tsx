import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigationStore } from '@/stores/navigationStore'

const STORY_TEXT =
  'Welcome, traveler. The digital world is in crisis. AI noise has corrupted the cloud infrastructure, and only the bravest engineers can restore balance. I am Uni-kun, your guide through this journey. Together, we will build, defend, and conquer.'

export function StageIntro() {
  const nextStage = useNavigationStore((s) => s.nextStage)
  const [displayedChars, setDisplayedChars] = useState(0)
  const isComplete = displayedChars >= STORY_TEXT.length

  useEffect(() => {
    if (displayedChars < STORY_TEXT.length) {
      const timer = setTimeout(() => setDisplayedChars((c) => c + 1), 30)
      return () => clearTimeout(timer)
    }
  }, [displayedChars])

  function handleTap() {
    if (!isComplete) {
      setDisplayedChars(STORY_TEXT.length)
    } else {
      nextStage()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center justify-center p-6 cursor-pointer select-none"
      onClick={handleTap}
    >
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="text-7xl mb-8"
      >
        🤖
      </motion.div>

      <h2 className="text-xl font-bold text-op-primary mb-4">Uni-kun</h2>

      <p className="text-op-text max-w-md text-center leading-relaxed min-h-[120px]">
        {STORY_TEXT.slice(0, displayedChars)}
        {!isComplete && <span className="animate-pulse">|</span>}
      </p>

      {isComplete && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-op-text/60 text-sm mt-8"
        >
          Tap to continue
        </motion.p>
      )}
    </motion.div>
  )
}
