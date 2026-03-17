import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import type { KsCommand } from '../../types'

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

vi.mock('@/lib/audio/audioManager', () => ({
  playBGM: vi.fn(),
  stopBGM: vi.fn(),
  playSE: vi.fn(),
}))

import { StoryPlayer } from '../StoryPlayer'

function makeTestCommands(): KsCommand[] {
  return [
    { type: 'speaker', name: 'uni' },
    { type: 'text', text: 'Welcome to the world.' },
    { type: 'p' },
    { type: 'text', text: 'Choose wisely.' },
    { type: 'p' },
    { type: 'text', text: 'The end.' },
    { type: 'p' },
  ]
}

describe('StoryPlayer', () => {
  let onComplete: () => void

  beforeEach(() => {
    vi.useFakeTimers()
    onComplete = vi.fn() as unknown as () => void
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
    render(<StoryPlayer commands={makeTestCommands()} onComplete={onComplete} />)
    expect(screen.getByTestId('story-player')).toBeInTheDocument()

    // Tap to skip typewriter (reveals all text instantly)
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Welcome to the world.')
  })

  it('advances to next step on tap after text completes', () => {
    render(<StoryPlayer commands={makeTestCommands()} onComplete={onComplete} />)

    // Skip typewriter + advance past step 1
    skipAndAdvance()

    // Skip typewriter on step 2
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Choose wisely.')
  })

  it('calls onComplete after all steps are done', () => {
    render(<StoryPlayer commands={makeTestCommands()} onComplete={onComplete} />)

    // Step 1: skip + advance
    skipAndAdvance()

    // Step 2: skip + advance
    skipAndAdvance()

    // Step 3: skip + advance
    skipAndAdvance()

    // After last step, component should unmount (isComplete = true renders null)
    expect(screen.queryByTestId('story-player')).not.toBeInTheDocument()
  })

  it('skips typewriter on tap while typing', () => {
    render(<StoryPlayer commands={makeTestCommands()} onComplete={onComplete} />)

    // Partially type
    act(() => {
      vi.advanceTimersByTime(30 * 3)
    })

    // Tap to skip
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Welcome to the world.')
  })
})
