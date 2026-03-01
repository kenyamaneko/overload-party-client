import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import type { ChoiceOption } from '../types'

interface ChoiceOverlayProps {
  choices: ChoiceOption[]
  onSelect: (index: number) => void
}

export function ChoiceOverlay({ choices, onSelect }: ChoiceOverlayProps) {
  const { t } = useTranslation('story')

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 flex items-center justify-center"
      data-testid="choice-overlay"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Dim background */}
      <div className="absolute inset-0 bg-black/40" />

      <div className="relative flex flex-col gap-[calc(var(--gw,360px)*0.03)] px-[calc(var(--gw,360px)*0.1)] w-full">
        {choices.map((choice, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(i)}
            className="w-full bg-op-bg-darker/90 border border-op-primary/40 rounded-lg
              px-[calc(var(--gw,360px)*0.05)] py-[calc(var(--gw,360px)*0.03)]
              text-op-text font-semibold transition-colors
              hover:border-op-primary/80 hover:bg-op-bg-darker"
            style={{ fontSize: 'calc(var(--gw, 360px) * 0.038)' }}
            data-testid={`choice-${i}`}
          >
            {t(choice.labelKey)}
          </motion.button>
        ))}
      </div>
    </motion.div>
  )
}
