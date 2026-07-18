import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
    button: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, transition: _transition, whileTap: _whileTap, ...rest } = props
      return <button {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>{children}</button>
    },
  },
}))

import { ChoiceOverlay } from '../ChoiceOverlay'

describe('選択肢オーバーレイ', () => {
  const choices = [
    { text: 'choice.optionA', target: '*responseA' },
    { text: 'choice.optionB', target: '*responseB' },
    { text: 'choice.optionC', target: '*responseC' },
  ]

  it.each([
    { index: 0, text: 'choice.optionA' },
    { index: 1, text: 'choice.optionB' },
    { index: 2, text: 'choice.optionC' },
  ])('選択肢を渡すと、choice-$index ボタンに $text が表示される', ({ index, text }) => {
    render(<ChoiceOverlay choices={choices} onSelect={vi.fn()} />)
    expect(screen.getByTestId(`choice-${index}`)).toHaveTextContent(text)
  })

  it('choice-1 をクリックすると、onSelect がインデックス 1 で呼ばれる', () => {
    const onSelect = vi.fn()
    render(<ChoiceOverlay choices={choices} onSelect={onSelect} />)

    fireEvent.click(screen.getByTestId('choice-1'))
    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('複数のボタンを順にクリックすると、onSelect がそれぞれのインデックスで呼ばれる', () => {
    const onSelect = vi.fn()
    render(<ChoiceOverlay choices={choices} onSelect={onSelect} />)

    fireEvent.click(screen.getByTestId('choice-0'))
    expect(onSelect).toHaveBeenCalledWith(0)

    fireEvent.click(screen.getByTestId('choice-2'))
    expect(onSelect).toHaveBeenCalledWith(2)
  })

  it('選択肢が 1 件のとき、その 1 件だけが表示され選択できる', () => {
    const onSelect = vi.fn()
    const singleChoice = [{ text: 'choice.only', target: '*only' }]
    render(<ChoiceOverlay choices={singleChoice} onSelect={onSelect} />)

    expect(screen.getByTestId('choice-0')).toHaveTextContent('choice.only')
    expect(screen.queryByTestId('choice-1')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('choice-0'))
    expect(onSelect).toHaveBeenCalledWith(0)
  })

  it('choice-overlay をクリックしても、親要素へクリックイベントが伝播しない', () => {
    const parentClick = vi.fn()
    const onSelect = vi.fn()
    render(
      <div onClick={parentClick}>
        <ChoiceOverlay choices={choices} onSelect={onSelect} />
      </div>,
    )

    fireEvent.click(screen.getByTestId('choice-overlay'))
    expect(parentClick).not.toHaveBeenCalled()
  })
})
