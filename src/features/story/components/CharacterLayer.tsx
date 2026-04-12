import { motion, AnimatePresence } from 'framer-motion'
import type { TargetAndTransition } from 'framer-motion'
import type { CharacterDisplay, CharacterDef, TransitionType } from '../types'
import { assetUrl } from '@/lib/assets/assetUrl'

interface CharacterLayerProps {
  characters: CharacterDisplay[]
  characterDefs: Record<string, CharacterDef>
  transition: TransitionType
}

const positionStyles: Record<string, { left: string; transform: string }> = {
  left: { left: '15%', transform: 'translateX(-50%)' },
  center: { left: '50%', transform: 'translateX(-50%)' },
  right: { left: '85%', transform: 'translateX(-50%)' },
}

const transitionVariants: Record<
  TransitionType,
  { initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition }
> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  'slide-left': {
    initial: { opacity: 0, x: -60 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -60 },
  },
  'slide-right': {
    initial: { opacity: 0, x: 60 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 60 },
  },
  none: {
    initial: {},
    animate: {},
    exit: {},
  },
}

/** CharacterLayer はストーリー画面のキャラクターレイヤーを表示します */
export function CharacterLayer({ characters, characterDefs, transition }: CharacterLayerProps) {
  const variants = transitionVariants[transition]

  return (
    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
      <AnimatePresence mode="sync">
        {characters.map((c) => {
          const def = characterDefs[c.characterId]
          if (!def) return null
          const spriteSrc = def.sprites[c.emotion]
          if (!spriteSrc) return null
          const pos = positionStyles[c.position] ?? positionStyles.center

          return (
            <motion.img
              key={`${c.characterId}-${c.position}`}
              src={assetUrl(spriteSrc)}
              alt={c.characterId}
              draggable={false}
              initial={variants.initial}
              animate={variants.animate}
              exit={variants.exit}
              transition={{ duration: 0.4 }}
              className="absolute bottom-[30%]"
              style={{
                ...pos,
                height: '60%',
                objectFit: 'contain',
                objectPosition: 'bottom',
              }}
            />
          )
        })}
      </AnimatePresence>
    </div>
  )
}
