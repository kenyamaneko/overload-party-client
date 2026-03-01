import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import type { AdvanceMode } from '../types'

interface TextBoxProps {
  speakerName: string | null
  speakerColor: string | null
  displayedText: string
  isTyping: boolean
  advanceMode: AdvanceMode
  onSetAdvanceMode: (mode: AdvanceMode) => void
  onTap: () => void
}

export function TextBox({
  speakerName,
  speakerColor,
  displayedText,
  isTyping,
  advanceMode,
  onSetAdvanceMode,
  onTap,
}: TextBoxProps) {
  const { t } = useTranslation('story')

  return (
    <div
      className="absolute bottom-0 left-0 right-0 z-30"
      style={{ height: '30%' }}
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
              className="px-[calc(var(--gw,360px)*0.03)] py-[calc(var(--gw,360px)*0.008)] rounded-md font-bold"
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
              label={t('ui.auto')}
              isActive={advanceMode === 'auto'}
              onClick={() => onSetAdvanceMode(advanceMode === 'auto' ? 'manual' : 'auto')}
            />
            <ModeButton
              label={t('ui.skip')}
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
          {displayedText}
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
            className="text-center"
            style={{
              fontSize: 'calc(var(--gw, 360px) * 0.025)',
              color: 'rgba(163, 214, 255, 0.6)',
            }}
            data-testid="tap-indicator"
          >
            {t('ui.tapToContinue')}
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
      className={`font-mono font-bold rounded-md transition-colors
        px-[calc(var(--gw,360px)*0.02)] py-[calc(var(--gw,360px)*0.006)]
        ${
          isActive
            ? 'bg-op-primary/30 text-op-primary border border-op-primary/50'
            : 'bg-op-bg-darker/50 text-op-text/40 border border-op-text/10'
        }`}
      style={{ fontSize: 'calc(var(--gw, 360px) * 0.028)' }}
    >
      {label}
    </button>
  )
}
