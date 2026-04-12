import { useEffect, useRef, useCallback, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useStoryEngine } from '../hooks/useStoryEngine'
import { useTypewriter } from '../hooks/useTypewriter'
import { BackgroundLayer } from './BackgroundLayer'
import { CharacterLayer } from './CharacterLayer'
import { TextBox } from './TextBox'
import { ChoiceOverlay } from './ChoiceOverlay'
import type { KsCommand } from '../types'

interface StoryPlayerProps {
  commands: KsCommand[]
  onComplete: () => void
}

/** StoryPlayer はストーリースクリプトの再生エンジン UI です */
export function StoryPlayer({ commands, onComplete }: StoryPlayerProps) {
  const engine = useStoryEngine(commands, onComplete)
  const {
    displaySegments,
    activeBackground,
    activeCharacters,
    characterDefs,
    characterTransition,
    backgroundTransition,
    speakerName,
    speakerColor,
    isChoicePhase,
    choices,
    isComplete,
    advanceMode,
    advance,
    selectChoice,
    setAdvanceMode,
  } = engine

  const { displayedSegments, isTyping, skipToEnd, reset } = useTypewriter(displaySegments, {
    speed: advanceMode === 'skip' ? 0 : 30,
  })

  // displaySegments が変わったら（新ステップ）タイプライターをリセット
  const flatText = useMemo(() => displaySegments.map((s) => s.text).join(''), [displaySegments])
  const prevFlatRef = useRef(flatText)
  useEffect(() => {
    if (flatText !== prevFlatRef.current) {
      reset(displaySegments)
      prevFlatRef.current = flatText
    }
  }, [flatText, displaySegments, reset])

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

  // スキップモード時はタイプライターを即時完了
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

  if (isComplete) return null

  return (
    <div className="h-full w-full relative overflow-hidden select-none" data-testid="story-player">
      {activeBackground && (
        <BackgroundLayer src={activeBackground} transition={backgroundTransition} />
      )}

      <CharacterLayer
        characters={activeCharacters}
        characterDefs={characterDefs}
        transition={characterTransition}
      />

      <TextBox
        speakerName={speakerName}
        speakerColor={speakerColor}
        displayedSegments={displayedSegments}
        isTyping={isTyping}
        advanceMode={advanceMode}
        onSetAdvanceMode={setAdvanceMode}
        onTap={handleTap}
      />

      <AnimatePresence>
        {isChoicePhase && choices.length > 0 && (
          <ChoiceOverlay choices={choices} onSelect={selectChoice} />
        )}
      </AnimatePresence>
    </div>
  )
}
