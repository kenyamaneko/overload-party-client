import { useState, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  ScenarioData,
  StoryStep,
  CharacterDisplay,
  ChoiceOption,
  AdvanceMode,
  TransitionType,
} from '../types'

type InternalPhase =
  | { kind: 'step' }
  | { kind: 'choice-response'; responseText: string; speakerId: string | null }

export interface StoryPlayerState {
  currentStep: StoryStep | undefined
  currentIndex: number
  totalSteps: number
  activeBackground: string
  activeCharacters: CharacterDisplay[]
  characterTransition: TransitionType
  backgroundTransition: 'fade' | 'none'
  speakerName: string | null
  speakerColor: string | null
  displayText: string
  isChoicePhase: boolean
  choiceOptions: ChoiceOption[] | null
  isComplete: boolean
  advanceMode: AdvanceMode
  advance: () => void
  selectChoice: (index: number) => void
  setAdvanceMode: (mode: AdvanceMode) => void
}

export function useStoryPlayer(
  scenario: ScenarioData,
  onComplete: () => void,
): StoryPlayerState {
  const { t } = useTranslation('story')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [phase, setPhase] = useState<InternalPhase>({ kind: 'step' })
  const [advanceMode, setAdvanceMode] = useState<AdvanceMode>('manual')

  const steps = scenario.steps
  const isComplete = currentIndex >= steps.length
  const step = isComplete ? undefined : steps[currentIndex]

  // Walk backwards to find the latest explicitly set background
  const activeBackground = useMemo(() => {
    for (let i = Math.min(currentIndex, steps.length - 1); i >= 0; i--) {
      const s = steps[i]
      if (s && 'background' in s && s.background) return s.background
    }
    return scenario.defaultBackground
  }, [currentIndex, steps, scenario.defaultBackground])

  // Walk backwards to find the latest explicitly set characters
  const activeCharacters = useMemo((): CharacterDisplay[] => {
    for (let i = Math.min(currentIndex, steps.length - 1); i >= 0; i--) {
      const s = steps[i]
      if (s?.characters) return s.characters
    }
    return []
  }, [currentIndex, steps])

  // Resolve display text
  const displayText = useMemo(() => {
    if (isComplete || !step) return ''
    if (phase.kind === 'choice-response') return phase.responseText
    return t(step.textKey)
  }, [isComplete, step, phase, t])

  // Speaker info
  const speakerInfo = useMemo(() => {
    if (isComplete || !step) return { name: null, color: null }

    let speakerId: string | null = null
    if (phase.kind === 'choice-response') {
      speakerId = phase.speakerId
    } else if (step.type === 'dialogue') {
      speakerId = step.speakerId
    } else if (step.type === 'choice') {
      speakerId = step.speakerId ?? null
    }

    if (!speakerId) return { name: null, color: null }
    const charDef = scenario.characters[speakerId]
    return {
      name: charDef ? t(charDef.nameKey) : speakerId,
      color: charDef?.color ?? null,
    }
  }, [isComplete, step, phase, scenario.characters, t])

  // Transitions
  const characterTransition: TransitionType =
    (!isComplete && step?.type === 'dialogue' && step.characterTransition) || 'none'
  const backgroundTransition: 'fade' | 'none' =
    (!isComplete && step && 'backgroundTransition' in step && step.backgroundTransition) || 'fade'

  const advanceToNext = useCallback(() => {
    const next = currentIndex + 1
    setPhase({ kind: 'step' })
    setCurrentIndex(next)
    if (next >= steps.length) {
      onComplete()
    }
  }, [currentIndex, steps.length, onComplete])

  const advance = useCallback(() => {
    if (isComplete) return

    if (phase.kind === 'choice-response') {
      advanceToNext()
      return
    }

    // For non-choice steps, advance directly
    if (step?.type !== 'choice') {
      advanceToNext()
    }
    // For choice steps in 'step' phase, wait for selectChoice
  }, [isComplete, phase, step, advanceToNext])

  const selectChoice = useCallback(
    (choiceIndex: number) => {
      if (isComplete || !step || step.type !== 'choice' || phase.kind !== 'step') return
      const choice = step.choices[choiceIndex]
      if (!choice) return
      setPhase({
        kind: 'choice-response',
        responseText: t(choice.responseKey),
        speakerId: choice.responseSpeakerId ?? step.speakerId ?? null,
      })
    },
    [isComplete, step, phase, t],
  )

  return {
    currentStep: step,
    currentIndex,
    totalSteps: steps.length,
    activeBackground,
    activeCharacters,
    characterTransition,
    backgroundTransition,
    speakerName: speakerInfo.name,
    speakerColor: speakerInfo.color,
    displayText,
    isChoicePhase: !isComplete && step?.type === 'choice' && phase.kind === 'step',
    choiceOptions: !isComplete && step?.type === 'choice' ? step.choices : null,
    isComplete,
    advanceMode,
    advance,
    selectChoice,
    setAdvanceMode,
  }
}
