import { motion } from 'framer-motion'

interface Choice {
  text: string
  target: string
  color?: string
}

interface ChoiceOverlayProps {
  choices: Choice[]
  onSelect: (index: number) => void
}

/** ChoiceOverlay はストーリーの選択肢オーバーレイを表示します */
export function ChoiceOverlay({ choices, onSelect }: ChoiceOverlayProps) {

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
            className="relative w-full bg-op-bg-darker/90 clip-md
              px-[calc(var(--gw,360px)*0.05)] py-[calc(var(--gw,360px)*0.03)]
              text-op-text font-semibold transition-colors
              hover:bg-op-bg-darker"
            style={{ fontSize: 'calc(var(--gw, 360px) * 0.038)' }}
            data-testid={`choice-${i}`}
          >
            <div className="absolute inset-0 clip-btn border-[3px] border-op-primary/40 pointer-events-none transition-colors group-hover:border-op-primary/80" />
            {choice.text}
          </motion.button>
        ))}
      </div>
    </motion.div>
  )
}
