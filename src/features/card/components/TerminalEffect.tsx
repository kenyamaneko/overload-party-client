import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface TerminalEffectProps {
  effectText: string
}

const PROMPT = '$ cat effect.log'
const TYPE_SPEED = 12 // ms per character

/** TerminalEffect はターミナル風のテキストエフェクトを表示します */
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
    <div className="h-full flex flex-col clip-sm overflow-hidden bg-[#0d1117]">
      {/* Title bar */}
      <div className="flex items-center justify-between shrink-0 px-2 h-[18px]">
        {/* macOS window dots */}
        <div className="flex gap-[5px]">
          <span className="block size-[7px] rounded-full bg-[#ff5f57]" />
          <span className="block size-[7px] rounded-full bg-[#febc2e]" />
          <span className="block size-[7px] rounded-full bg-[#28c840]" />
        </div>
        <span className="font-mono text-white/25 text-[9px]">effect.log</span>
      </div>

      {/* Terminal body */}
      <div className="flex-1 overflow-y-auto px-2 pb-1 terminal-scrollbar">
        {/* Prompt line */}
        <p className="font-mono text-[10px] text-white/40 whitespace-pre">
          {PROMPT}
        </p>

        {/* Effect text with typewriter */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className={`font-mono text-[10px] leading-relaxed whitespace-pre-wrap ${hasEffect ? 'text-green-400' : 'text-white/25'}`}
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
