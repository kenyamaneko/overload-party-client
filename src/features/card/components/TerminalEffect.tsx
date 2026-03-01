import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface TerminalEffectProps {
  effectText: string
}

const PROMPT = '$ cat effect.log'
const TYPE_SPEED = 12 // ms per character

export function TerminalEffect({ effectText }: TerminalEffectProps) {
  const hasEffect = effectText.length > 0
  const fullText = hasEffect ? effectText : '(no output)'
  const [displayLen, setDisplayLen] = useState(0)
  const [doneTyping, setDoneTyping] = useState(false)

  useEffect(() => {
    setDisplayLen(0)
    setDoneTyping(false)
  }, [fullText])

  useEffect(() => {
    if (displayLen >= fullText.length) {
      setDoneTyping(true)
      return
    }
    const timer = setTimeout(() => setDisplayLen((l) => l + 1), TYPE_SPEED)
    return () => clearTimeout(timer)
  }, [displayLen, fullText])

  return (
    <div className="h-full flex flex-col rounded-md overflow-hidden" style={{ background: '#0d1117' }}>
      {/* Title bar */}
      <div className="flex items-center justify-between shrink-0 px-2" style={{ height: '18px' }}>
        {/* macOS window dots */}
        <div className="flex gap-[5px]">
          <span className="block rounded-full" style={{ width: 7, height: 7, background: '#ff5f57' }} />
          <span className="block rounded-full" style={{ width: 7, height: 7, background: '#febc2e' }} />
          <span className="block rounded-full" style={{ width: 7, height: 7, background: '#28c840' }} />
        </div>
        <span className="font-mono text-white/25" style={{ fontSize: 9 }}>effect.log</span>
      </div>

      {/* Terminal body */}
      <div className="flex-1 overflow-y-auto px-2 pb-1 terminal-scrollbar">
        {/* Prompt line */}
        <p className="font-mono text-white/40 whitespace-pre" style={{ fontSize: 10 }}>
          {PROMPT}
        </p>

        {/* Effect text with typewriter */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="font-mono leading-relaxed whitespace-pre-wrap"
          style={{
            fontSize: 10,
            color: hasEffect ? '#4ade80' : 'rgba(255,255,255,0.25)',
          }}
        >
          {fullText.slice(0, displayLen)}
          {!doneTyping && (
            <span className="text-white/70">▌</span>
          )}
          {doneTyping && (
            <span className="animate-[cursor-blink_1s_step-end_infinite] text-white/70">_</span>
          )}
        </motion.p>
      </div>
    </div>
  )
}
