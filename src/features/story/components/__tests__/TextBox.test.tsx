import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'ui.auto': 'AUTO',
        'ui.skip': 'SKIP',
        'ui.tapToContinue': 'Tap to continue',
      }
      return translations[key] ?? key
    },
  }),
}))

// Mock framer-motion to render plain divs (avoid animation timing issues)
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, transition, whileTap, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
  },
}))

import { TextBox } from '../TextBox'

describe('TextBox', () => {
  const defaultProps = {
    speakerName: null,
    speakerColor: null,
    displayedSegments: [{ text: 'Hello World' }],
    isTyping: false,
    advanceMode: 'manual' as const,
    onSetAdvanceMode: vi.fn(),
    onTap: vi.fn(),
  }

  it('displays the dialogue text', () => {
    render(<TextBox {...defaultProps} />)
    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Hello World')
  })

  it('shows speaker name when provided', () => {
    render(<TextBox {...defaultProps} speakerName="Uni" speakerColor="#a3d6ff" />)
    expect(screen.getByTestId('speaker-name')).toHaveTextContent('Uni')
  })

  it('does not show speaker name when null', () => {
    render(<TextBox {...defaultProps} />)
    expect(screen.queryByTestId('speaker-name')).not.toBeInTheDocument()
  })

  it('shows typing cursor when isTyping is true', () => {
    render(<TextBox {...defaultProps} isTyping={true} />)
    expect(screen.getByTestId('typing-cursor')).toBeInTheDocument()
  })

  it('hides typing cursor when isTyping is false', () => {
    render(<TextBox {...defaultProps} isTyping={false} />)
    expect(screen.queryByTestId('typing-cursor')).not.toBeInTheDocument()
  })

  it('shows tap-to-continue indicator when not typing and in manual mode', () => {
    render(<TextBox {...defaultProps} isTyping={false} advanceMode="manual" />)
    expect(screen.getByTestId('tap-indicator')).toHaveTextContent('▼')
  })

  it('hides tap-to-continue indicator in auto mode', () => {
    render(<TextBox {...defaultProps} isTyping={false} advanceMode="auto" />)
    expect(screen.queryByTestId('tap-indicator')).not.toBeInTheDocument()
  })

  it('fires onTap when clicked', () => {
    const onTap = vi.fn()
    render(<TextBox {...defaultProps} onTap={onTap} />)
    fireEvent.click(screen.getByTestId('textbox'))
    expect(onTap).toHaveBeenCalledOnce()
  })

  it('renders AUTO and SKIP buttons', () => {
    render(<TextBox {...defaultProps} />)
    expect(screen.getByText('AUTO')).toBeInTheDocument()
    expect(screen.getByText('SKIP')).toBeInTheDocument()
  })

  it('toggles advance mode when AUTO button is clicked', () => {
    const onSetAdvanceMode = vi.fn()
    render(<TextBox {...defaultProps} onSetAdvanceMode={onSetAdvanceMode} />)
    fireEvent.click(screen.getByText('AUTO'))
    expect(onSetAdvanceMode).toHaveBeenCalledWith('auto')
  })

  it('toggles AUTO off when already active', () => {
    const onSetAdvanceMode = vi.fn()
    render(<TextBox {...defaultProps} advanceMode="auto" onSetAdvanceMode={onSetAdvanceMode} />)
    fireEvent.click(screen.getByText('AUTO'))
    expect(onSetAdvanceMode).toHaveBeenCalledWith('manual')
  })
})
