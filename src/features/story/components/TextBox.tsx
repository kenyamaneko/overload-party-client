import { Fragment } from 'react'
import { motion } from 'framer-motion'
import type { AdvanceMode, TextSegment } from '../types'

interface TextBoxProps {
  speakerName: string | null
  speakerColor: string | null
  displayedSegments: TextSegment[]
  isTyping: boolean
  advanceMode: AdvanceMode
  onSetAdvanceMode: (mode: AdvanceMode) => void
  onTap: () => void
}

/** TextBox はストーリーのテキストボックスを表示します */
export function TextBox({
  speakerName,
  speakerColor,
  displayedSegments,
  isTyping,
  advanceMode,
  onSetAdvanceMode,
  onTap,
}: TextBoxProps) {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 z-30 h-[30%]"
      onClick={onTap}
      data-testid="textbox"
    >
      {/* Semi-transparent background */}
      <div className="absolute inset-0 bg-op-bg-dark/85 backdrop-blur-sm" />

      {/* Content */}
      <div className="relative h-full flex flex-col px-[calc(var(--gw,360px)*0.05)] py-[calc(var(--gw,360px)*0.03)]">
        {/* Top row: name plate + mode buttons */}
        <div className="flex items-center justify-between mb-[calc(var(--gw,360px)*0.015)]">
          {/* Name plate */}
          {speakerName ? (
            <div
              className="px-[calc(var(--gw,360px)*0.03)] py-[calc(var(--gw,360px)*0.008)] clip-sm font-bold"
              style={{
                fontSize: 'calc(var(--gw, 360px) * 0.038)',
                backgroundColor: (speakerColor ?? '#a3d6ff') + '20',
                borderLeft: `3px solid ${speakerColor ?? '#a3d6ff'}`,
                color: speakerColor ?? '#a3d6ff',
              }}
              data-testid="speaker-name"
            >
              {speakerName}
            </div>
          ) : (
            <div />
          )}

          {/* AUTO / SKIP toggles */}
          <div
            className="flex gap-[calc(var(--gw,360px)*0.015)]"
            onClick={(e) => e.stopPropagation()}
          >
            <ModeButton
              label="AUTO"
              isActive={advanceMode === 'auto'}
              onClick={() => onSetAdvanceMode(advanceMode === 'auto' ? 'manual' : 'auto')}
            />
            <ModeButton
              label="SKIP"
              isActive={advanceMode === 'skip'}
              onClick={() => onSetAdvanceMode(advanceMode === 'skip' ? 'manual' : 'skip')}
            />
          </div>
        </div>

        {/* Text area */}
        <div
          className="flex-1 text-op-text leading-relaxed overflow-hidden"
          style={{ fontSize: 'calc(var(--gw, 360px) * 0.038)' }}
          data-testid="dialogue-text"
        >
          {displayedSegments.map((seg, i) => {
            if (seg.text === '\n') return <br key={i} />
            if (seg.ruby) {
              return (
                <ruby key={i} className="ruby-text">
                  {seg.text}
                  <rt style={{ fontSize: 'calc(var(--gw, 360px) * 0.02)' }}>{seg.ruby}</rt>
                </ruby>
              )
            }
            return <Fragment key={i}>{seg.text}</Fragment>
          })}
          {isTyping && (
            <span className="animate-pulse" data-testid="typing-cursor">
              |
            </span>
          )}
        </div>

        {/* Tap to continue indicator */}
        {!isTyping && advanceMode === 'manual' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-center text-op-primary/60"
            style={{ fontSize: 'calc(var(--gw, 360px) * 0.025)' }}
            data-testid="tap-indicator"
          >
            ▼
          </motion.div>
        )}
      </div>
    </div>
  )
}

function ModeButton({
  label,
  isActive,
  onClick,
}: {
  label: string
  isActive: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative font-mono font-bold clip-sm transition-colors
        px-[calc(var(--gw,360px)*0.02)] py-[calc(var(--gw,360px)*0.006)]
        ${
          isActive
            ? 'bg-op-primary/30 text-op-primary'
            : 'bg-op-bg-darker/50 text-op-text/40'
        }`}
      style={{ fontSize: 'calc(var(--gw, 360px) * 0.028)' }}
    >
      <div
        className={`absolute inset-0 clip-sm pointer-events-none ${
          isActive ? 'border border-op-primary/50' : 'border border-op-text/10'
        }`}
      />
      {label}
    </button>
  )
}
