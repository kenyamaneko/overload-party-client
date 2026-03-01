import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import type { ScenarioData } from '../../types'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'step1.text': 'Welcome to the world.',
        'step2.text': 'Choose wisely.',
        'step3.text': 'The end.',
        'choice.prompt': 'What do you want?',
        'choice.optionA': 'Option A',
        'choice.optionB': 'Option B',
        'choice.responseA': 'You chose A!',
        'choice.responseB': 'You chose B!',
        'characters.uni': 'Uni',
        'ui.auto': 'AUTO',
        'ui.skip': 'SKIP',
        'ui.tapToContinue': 'Tap to continue',
      }
      return translations[key] ?? key
    },
  }),
}))

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, exit, transition, whileTap, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
    img: (props: Record<string, unknown>) => {
      const { initial, animate, exit, transition, ...rest } = props
      return <img {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)} />
    },
    button: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, transition, whileTap, ...rest } = props
      return <button {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>{children}</button>
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}))

import { StoryPlayer } from '../StoryPlayer'

function makeTestScenario(): ScenarioData {
  return {
    id: 'test',
    titleKey: 'test.title',
    defaultBackground: '/bg/default.webp',
    characters: {
      uni: {
        id: 'uni',
        nameKey: 'characters.uni',
        color: '#a3d6ff',
        sprites: { normal: '/uni-normal.webp' },
      },
    },
    steps: [
      {
        type: 'dialogue',
        speakerId: 'uni',
        textKey: 'step1.text',
        characters: [{ characterId: 'uni', emotion: 'normal', position: 'center' }],
      },
      {
        type: 'choice',
        speakerId: 'uni',
        textKey: 'choice.prompt',
        choices: [
          { labelKey: 'choice.optionA', responseKey: 'choice.responseA' },
          { labelKey: 'choice.optionB', responseKey: 'choice.responseB' },
        ],
      },
      {
        type: 'dialogue',
        speakerId: 'uni',
        textKey: 'step3.text',
      },
    ],
  }
}

describe('StoryPlayer', () => {
  let onComplete: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.useFakeTimers()
    onComplete = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  /** Tap textbox twice: first skip typewriter, then advance */
  function skipAndAdvance() {
    fireEvent.click(screen.getByTestId('textbox')) // skip typewriter
    fireEvent.click(screen.getByTestId('textbox')) // advance to next step
  }

  it('renders the first step text via typewriter', () => {
    render(<StoryPlayer scenario={makeTestScenario()} onComplete={onComplete} />)
    expect(screen.getByTestId('story-player')).toBeInTheDocument()

    // Tap to skip typewriter (reveals all text instantly)
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Welcome to the world.')
  })

  it('advances to next step on tap after text completes', () => {
    render(<StoryPlayer scenario={makeTestScenario()} onComplete={onComplete} />)

    // Skip typewriter + advance past step 1
    skipAndAdvance()

    // Skip typewriter on choice prompt
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('choice-overlay')).toBeInTheDocument()
  })

  it('shows choice buttons on choice step', () => {
    render(<StoryPlayer scenario={makeTestScenario()} onComplete={onComplete} />)

    // Skip + advance past step 1
    skipAndAdvance()

    // Skip typewriter on choice prompt
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('choice-0')).toHaveTextContent('Option A')
    expect(screen.getByTestId('choice-1')).toHaveTextContent('Option B')
  })

  it('shows choice response after selecting an option', () => {
    render(<StoryPlayer scenario={makeTestScenario()} onComplete={onComplete} />)

    // Skip + advance past step 1
    skipAndAdvance()

    // Skip choice prompt typewriter
    fireEvent.click(screen.getByTestId('textbox'))

    // Select option A
    fireEvent.click(screen.getByTestId('choice-0'))

    // Skip typewriter on response
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('You chose A!')
  })

  it('calls onComplete after all steps are done', () => {
    render(<StoryPlayer scenario={makeTestScenario()} onComplete={onComplete} />)

    // Step 1: skip + advance
    skipAndAdvance()

    // Step 2 (choice): skip prompt + select option
    fireEvent.click(screen.getByTestId('textbox'))
    fireEvent.click(screen.getByTestId('choice-0'))

    // Choice response: skip + advance
    skipAndAdvance()

    // Step 3: skip + advance
    skipAndAdvance()

    expect(onComplete).toHaveBeenCalledOnce()
  })

  it('skips typewriter on tap while typing', () => {
    render(<StoryPlayer scenario={makeTestScenario()} onComplete={onComplete} />)

    // Partially type
    act(() => {
      vi.advanceTimersByTime(30 * 3)
    })

    // Tap to skip
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Welcome to the world.')
  })
})
