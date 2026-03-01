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
      const { initial, animate, exit, transition, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
    button: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, transition, whileTap, ...rest } = props
      return <button {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>{children}</button>
    },
  },
}))

import { ChoiceOverlay } from '../ChoiceOverlay'

describe('ChoiceOverlay', () => {
  const choices = [
    { labelKey: 'choice.optionA', responseKey: 'choice.responseA' },
    { labelKey: 'choice.optionB', responseKey: 'choice.responseB' },
    { labelKey: 'choice.optionC', responseKey: 'choice.responseC' },
  ]

  it('renders all choice buttons', () => {
    render(<ChoiceOverlay choices={choices} onSelect={vi.fn()} />)
    expect(screen.getByTestId('choice-0')).toHaveTextContent('choice.optionA')
    expect(screen.getByTestId('choice-1')).toHaveTextContent('choice.optionB')
    expect(screen.getByTestId('choice-2')).toHaveTextContent('choice.optionC')
  })

  it('calls onSelect with correct index when clicked', () => {
    const onSelect = vi.fn()
    render(<ChoiceOverlay choices={choices} onSelect={onSelect} />)

    fireEvent.click(screen.getByTestId('choice-1'))
    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('calls onSelect for each button independently', () => {
    const onSelect = vi.fn()
    render(<ChoiceOverlay choices={choices} onSelect={onSelect} />)

    fireEvent.click(screen.getByTestId('choice-0'))
    expect(onSelect).toHaveBeenCalledWith(0)

    fireEvent.click(screen.getByTestId('choice-2'))
    expect(onSelect).toHaveBeenCalledWith(2)
  })

  it('does not propagate click events to parent', () => {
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
