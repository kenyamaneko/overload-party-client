import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import type { KsCommand } from '../../types'

// key をそのまま返し、テストは翻訳キーでアサートする
// （翻訳の文言変更でテストが壊れないようにするため）
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, whileTap: _whileTap, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
    img: (props: Record<string, unknown>) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, ...rest } = props
      return <img {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)} />
    },
    button: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, transition: _transition, whileTap: _whileTap, ...rest } = props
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

describe('ストーリープレイヤー', () => {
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

  it('レンダー直後にタイプライターをスキップすると、最初のステップのテキスト「Welcome to the world.」が表示される', () => {
    render(<StoryPlayer commands={makeTestCommands()} onComplete={onComplete} />)
    expect(screen.getByTestId('story-player')).toBeInTheDocument()

    // タイプライターをスキップ（全テキストを即時表示）
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Welcome to the world.')
  })

  it('テキスト表示後にタップして進むと、次のステップのテキスト「Choose wisely.」が表示される', () => {
    render(<StoryPlayer commands={makeTestCommands()} onComplete={onComplete} />)

    // タイプライターをスキップ + ステップ1を超えて進行
    skipAndAdvance()

    // ステップ2でタイプライターをスキップ
    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Choose wisely.')
  })

  it('全ステップをタップで消化すると、story-player がアンマウントされ表示されなくなる', () => {
    render(<StoryPlayer commands={makeTestCommands()} onComplete={onComplete} />)

    // ステップ1: スキップ + 進行
    skipAndAdvance()

    // ステップ2: スキップ + 進行
    skipAndAdvance()

    // ステップ3: スキップ + 進行
    skipAndAdvance()

    // 最終ステップ後、コンポーネントはアンマウントされるはず（isComplete = true で null をレンダー）
    expect(screen.queryByTestId('story-player')).not.toBeInTheDocument()
  })

  it('タイプ中にタップすると、タイプライターがスキップされ「Welcome to the world.」が即時表示される', () => {
    render(<StoryPlayer commands={makeTestCommands()} onComplete={onComplete} />)

    act(() => {
      vi.advanceTimersByTime(30 * 3)
    })

    fireEvent.click(screen.getByTestId('textbox'))

    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Welcome to the world.')
  })
})
