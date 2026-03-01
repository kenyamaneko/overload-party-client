import { useEffect, useRef, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useStoryPlayer } from '../hooks/useStoryPlayer'
import { useTypewriter } from '../hooks/useTypewriter'
import { BackgroundLayer } from './BackgroundLayer'
import { CharacterLayer } from './CharacterLayer'
import { TextBox } from './TextBox'
import { ChoiceOverlay } from './ChoiceOverlay'
import type { ScenarioData } from '../types'

interface StoryPlayerProps {
  scenario: ScenarioData
  onComplete: () => void
}

export function StoryPlayer({ scenario, onComplete }: StoryPlayerProps) {
  const player = useStoryPlayer(scenario, onComplete)
  const {
    displayText,
    activeBackground,
    activeCharacters,
    characterTransition,
    backgroundTransition,
    speakerName,
    speakerColor,
    isChoicePhase,
    choiceOptions,
    isComplete,
    advanceMode,
    advance,
    selectChoice,
    setAdvanceMode,
  } = player

  const { displayedText, isTyping, skipToEnd, reset } = useTypewriter(displayText, {
    speed: advanceMode === 'skip' ? 0 : 30,
  })

  // When displayText changes (new step), reset typewriter
  const prevTextRef = useRef(displayText)
  useEffect(() => {
    if (displayText !== prevTextRef.current) {
      reset(displayText)
      prevTextRef.current = displayText
    }
  }, [displayText, reset])

  // AUTO mode: auto-advance after text completes
  useEffect(() => {
    if (advanceMode === 'auto' && !isTyping && !isChoicePhase && !isComplete) {
      const timer = setTimeout(() => advance(), 2000)
      return () => clearTimeout(timer)
    }
  }, [advanceMode, isTyping, isChoicePhase, isComplete, advance])

  // SKIP mode: rapid advance
  useEffect(() => {
    if (advanceMode === 'skip' && !isTyping && !isChoicePhase && !isComplete) {
      const timer = setTimeout(() => advance(), 100)
      return () => clearTimeout(timer)
    }
  }, [advanceMode, isTyping, isChoicePhase, isComplete, advance])

  // In skip mode, immediately complete typewriter
  useEffect(() => {
    if (advanceMode === 'skip' && isTyping) {
      skipToEnd()
    }
  }, [advanceMode, isTyping, skipToEnd])

  const handleTap = useCallback(() => {
    if (isChoicePhase) return
    if (isTyping) {
      skipToEnd()
    } else {
      advance()
    }
  }, [isTyping, isChoicePhase, skipToEnd, advance])

  const handleChoiceSelect = useCallback(
    (index: number) => {
      selectChoice(index)
    },
    [selectChoice],
  )

  if (isComplete) return null

  return (
    <div className="h-full w-full relative overflow-hidden select-none" data-testid="story-player">
      <BackgroundLayer src={activeBackground} transition={backgroundTransition} />

      <CharacterLayer
        characters={activeCharacters}
        characterDefs={scenario.characters}
        transition={characterTransition}
      />

      <TextBox
        speakerName={speakerName}
        speakerColor={speakerColor}
        displayedText={displayedText}
        isTyping={isTyping}
        advanceMode={advanceMode}
        onSetAdvanceMode={setAdvanceMode}
        onTap={handleTap}
      />

      <AnimatePresence>
        {isChoicePhase && choiceOptions && (
          <ChoiceOverlay choices={choiceOptions} onSelect={handleChoiceSelect} />
        )}
      </AnimatePresence>
    </div>
  )
}
