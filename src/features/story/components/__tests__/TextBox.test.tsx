import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

// key をそのまま返し、テストは翻訳キーでアサートする
// （翻訳の文言変更でテストが壊れないようにするため）
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}))

// framer-motion をモックして plain div をレンダー（アニメーションタイミングの問題を回避）
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, transition: _transition, whileTap: _whileTap, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
  },
}))

import { TextBox } from '../TextBox'

describe('ストーリーのテキストボックス (TextBox)', () => {
  const defaultProps = {
    speakerName: null,
    speakerColor: null,
    displayedSegments: [{ text: 'Hello World' }],
    isTyping: false,
    advanceMode: 'manual' as const,
    onSetAdvanceMode: vi.fn(),
    onTap: vi.fn(),
  }

  it('displayedSegments のテキストが dialogue-text に表示される', () => {
    render(<TextBox {...defaultProps} />)
    expect(screen.getByTestId('dialogue-text')).toHaveTextContent('Hello World')
  })

  it('改行セグメントは、改行として描画され前後のテキストが分かれる', () => {
    render(<TextBox {...defaultProps} displayedSegments={[{ text: 'A' }, { text: '\n' }, { text: 'B' }]} />)
    const dialogueText = screen.getByTestId('dialogue-text')
    expect(dialogueText.querySelectorAll('br')).toHaveLength(1)
    expect(dialogueText).toHaveTextContent('AB')
  })

  it('ルビ付きセグメントは、本文の上にルビが表示される', () => {
    render(<TextBox {...defaultProps} displayedSegments={[{ text: '彼方', ruby: 'かなた' }]} />)
    const dialogueText = screen.getByTestId('dialogue-text')
    const ruby = dialogueText.querySelector('ruby')
    expect(ruby).toHaveTextContent('彼方')
    expect(ruby?.querySelector('rt')).toHaveTextContent('かなた')
  })

  describe('話者名の表示', () => {
    it('話者名が渡されると、speaker-name に話者名が表示される', () => {
      render(<TextBox {...defaultProps} speakerName="Uni" speakerColor="#a3d6ff" />)
      expect(screen.getByTestId('speaker-name')).toHaveTextContent('Uni')
    })

    it('話者名が null のとき、speaker-name は表示されない', () => {
      render(<TextBox {...defaultProps} />)
      expect(screen.queryByTestId('speaker-name')).not.toBeInTheDocument()
    })
  })

  describe('タイピングカーソルの表示', () => {
    it('isTyping が true のとき、typing-cursor が表示される', () => {
      render(<TextBox {...defaultProps} isTyping={true} />)
      expect(screen.getByTestId('typing-cursor')).toBeInTheDocument()
    })

    it('isTyping が false のとき、typing-cursor は表示されない', () => {
      render(<TextBox {...defaultProps} isTyping={false} />)
      expect(screen.queryByTestId('typing-cursor')).not.toBeInTheDocument()
    })
  })

  describe('タップ送りインジケータの表示', () => {
    it('タイプ中でなく manual モードのとき、tap-indicator に「▼」が表示される', () => {
      render(<TextBox {...defaultProps} isTyping={false} advanceMode="manual" />)
      expect(screen.getByTestId('tap-indicator')).toHaveTextContent('▼')
    })

    it('auto モードのとき、tap-indicator は表示されない', () => {
      render(<TextBox {...defaultProps} isTyping={false} advanceMode="auto" />)
      expect(screen.queryByTestId('tap-indicator')).not.toBeInTheDocument()
    })
  })

  it('textbox をクリックすると、onTap が1回呼ばれる', () => {
    const onTap = vi.fn()
    render(<TextBox {...defaultProps} onTap={onTap} />)
    fireEvent.click(screen.getByTestId('textbox'))
    expect(onTap).toHaveBeenCalledOnce()
  })

  it.each(['AUTO', 'SKIP'])('%s ボタンが表示される', (label) => {
    render(<TextBox {...defaultProps} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  describe('AUTO ボタンによる送りモードの切り替え', () => {
    it.each([
      { advanceMode: 'manual' as const, expected: 'auto' },
      { advanceMode: 'auto' as const, expected: 'manual' },
    ])('advanceMode が $advanceMode のとき AUTO をクリックすると、onSetAdvanceMode が $expected で呼ばれる', ({ advanceMode, expected }) => {
      const onSetAdvanceMode = vi.fn()
      render(<TextBox {...defaultProps} advanceMode={advanceMode} onSetAdvanceMode={onSetAdvanceMode} />)
      fireEvent.click(screen.getByText('AUTO'))
      expect(onSetAdvanceMode).toHaveBeenCalledWith(expected)
    })
  })
})
