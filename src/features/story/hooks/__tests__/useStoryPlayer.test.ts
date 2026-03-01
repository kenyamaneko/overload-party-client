import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ScenarioData } from '../../types'

// Mock i18n — return the key itself for predictable assertions
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}))

import { useStoryPlayer } from '../useStoryPlayer'

function makeScenario(overrides?: Partial<ScenarioData>): ScenarioData {
  return {
    id: 'test',
    titleKey: 'test.title',
    defaultBackground: '/bg/default.webp',
    characters: {
      uni: {
        id: 'uni',
        nameKey: 'characters.uni',
        color: '#a3d6ff',
        sprites: { normal: '/uni-normal.webp', happy: '/uni-happy.webp' },
      },
    },
    steps: [
      {
        type: 'dialogue',
        speakerId: 'uni',
        textKey: 'step1.text',
        background: '/bg/scene1.webp',
        characters: [{ characterId: 'uni', emotion: 'normal', position: 'center' }],
        characterTransition: 'fade',
      },
      {
        type: 'dialogue',
        speakerId: 'uni',
        textKey: 'step2.text',
      },
      {
        type: 'narration',
        textKey: 'step3.text',
        background: '/bg/scene2.webp',
      },
    ],
    ...overrides,
  }
}

describe('useStoryPlayer', () => {
  let onComplete: ReturnType<typeof vi.fn>

  beforeEach(() => {
    onComplete = vi.fn()
  })

  it('has correct initial state', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    expect(result.current.currentIndex).toBe(0)
    expect(result.current.isComplete).toBe(false)
    expect(result.current.totalSteps).toBe(3)
    expect(result.current.advanceMode).toBe('manual')
  })

  it('resolves displayText via i18n t() function', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    // Our mock t() returns the key itself
    expect(result.current.displayText).toBe('step1.text')
  })

  it('advance() increments currentIndex', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    act(() => {
      result.current.advance()
    })
    expect(result.current.currentIndex).toBe(1)
    expect(result.current.displayText).toBe('step2.text')
  })

  it('calls onComplete after the last step', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    // Advance through all 3 steps
    act(() => result.current.advance())
    act(() => result.current.advance())
    act(() => result.current.advance())

    expect(result.current.isComplete).toBe(true)
    expect(onComplete).toHaveBeenCalledOnce()
  })

  it('inherits background from previous step when not specified', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    // Step 0 has background '/bg/scene1.webp'
    expect(result.current.activeBackground).toBe('/bg/scene1.webp')

    // Step 1 has no background — should inherit from step 0
    act(() => result.current.advance())
    expect(result.current.activeBackground).toBe('/bg/scene1.webp')

    // Step 2 has background '/bg/scene2.webp'
    act(() => result.current.advance())
    expect(result.current.activeBackground).toBe('/bg/scene2.webp')
  })

  it('uses defaultBackground when no step specifies one', () => {
    const scenario = makeScenario({
      steps: [
        { type: 'narration', textKey: 'step1' },
      ],
    })
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))
    expect(result.current.activeBackground).toBe('/bg/default.webp')
  })

  it('inherits characters from previous step when not specified', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    // Step 0 has characters
    expect(result.current.activeCharacters).toHaveLength(1)
    expect(result.current.activeCharacters[0]?.characterId).toBe('uni')

    // Step 1 has no characters — inherits
    act(() => result.current.advance())
    expect(result.current.activeCharacters).toHaveLength(1)
  })

  it('resolves speakerName and speakerColor for dialogue steps', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    expect(result.current.speakerName).toBe('characters.uni')
    expect(result.current.speakerColor).toBe('#a3d6ff')
  })

  it('returns null speaker for narration steps', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    // Advance to narration step (index 2)
    act(() => result.current.advance())
    act(() => result.current.advance())

    expect(result.current.speakerName).toBeNull()
    expect(result.current.speakerColor).toBeNull()
  })

  describe('choice steps', () => {
    function makeChoiceScenario(): ScenarioData {
      return makeScenario({
        steps: [
          {
            type: 'dialogue',
            speakerId: 'uni',
            textKey: 'before.choice',
          },
          {
            type: 'choice',
            speakerId: 'uni',
            textKey: 'choice.prompt',
            choices: [
              { labelKey: 'choice.optionA', responseKey: 'choice.responseA' },
              {
                labelKey: 'choice.optionB',
                responseKey: 'choice.responseB',
                responseSpeakerId: 'uni',
              },
            ],
          },
          {
            type: 'dialogue',
            speakerId: 'uni',
            textKey: 'after.choice',
          },
        ],
      })
    }

    it('sets isChoicePhase true on choice step', () => {
      const scenario = makeChoiceScenario()
      const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

      act(() => result.current.advance()) // advance to choice step
      expect(result.current.isChoicePhase).toBe(true)
      expect(result.current.choiceOptions).toHaveLength(2)
    })

    it('advance() does nothing during choice phase', () => {
      const scenario = makeChoiceScenario()
      const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

      act(() => result.current.advance()) // go to choice step
      const indexBefore = result.current.currentIndex

      act(() => result.current.advance()) // should not advance
      expect(result.current.currentIndex).toBe(indexBefore)
    })

    it('selectChoice sets response text', () => {
      const scenario = makeChoiceScenario()
      const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

      act(() => result.current.advance()) // go to choice step
      act(() => result.current.selectChoice(0))

      expect(result.current.isChoicePhase).toBe(false)
      // Mock t() returns the key
      expect(result.current.displayText).toBe('choice.responseA')
    })

    it('advance after choice response moves to next step', () => {
      const scenario = makeChoiceScenario()
      const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

      act(() => result.current.advance()) // go to choice step
      act(() => result.current.selectChoice(1)) // pick option B
      act(() => result.current.advance()) // advance past response

      expect(result.current.currentIndex).toBe(2)
      expect(result.current.displayText).toBe('after.choice')
    })

    it('uses responseSpeakerId when specified', () => {
      const scenario = makeChoiceScenario()
      const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

      act(() => result.current.advance())
      act(() => result.current.selectChoice(1))

      expect(result.current.speakerName).toBe('characters.uni')
    })
  })

  it('setAdvanceMode changes the mode', () => {
    const scenario = makeScenario()
    const { result } = renderHook(() => useStoryPlayer(scenario, onComplete))

    act(() => result.current.setAdvanceMode('auto'))
    expect(result.current.advanceMode).toBe('auto')

    act(() => result.current.setAdvanceMode('skip'))
    expect(result.current.advanceMode).toBe('skip')

    act(() => result.current.setAdvanceMode('manual'))
    expect(result.current.advanceMode).toBe('manual')
  })
})
