import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SelectingPhase } from '../SelectingPhase'

// Mock i18n
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'selecting.title': 'Select Starting Resources',
        'selecting.selectFrontend': 'Select Frontend Resource',
        'selecting.selectBackend': 'Select Backend Resource',
        'selecting.waitingForOpponent': 'Waiting for opponent...',
        'selecting.frontend': 'Frontend',
        'selecting.backend': 'Backend',
        'selecting.cost': 'Cost:',
        'selecting.waiting': 'Waiting...',
        'common:reset': 'Reset',
        'common:confirm': 'Confirm',
      }
      return translations[key] ?? key
    },
  }),
}))

const mockSendSelectStarters = vi.fn()

vi.mock('@/lib/ws', () => ({
  wsClient: {
    sendSelectStarters: (...args: unknown[]) => mockSendSelectStarters(...args),
  },
}))

// Mock ListCard
vi.mock('@/components/card', () => ({
  ListCard: ({ card }: { card: { card_name: string } }) => <div data-testid={`card-${card.card_name}`}>{card.card_name}</div>,
}))

// Mock Button
vi.mock('@/components', () => ({
  Button: ({ children, onClick, disabled }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; variant?: string; size?: string }) => (
    <button onClick={onClick} disabled={disabled}>{children}</button>
  ),
}))

const mockResourceCards = [
  {
    card_no: 1, card_name: 'Compute-A', faction: 'SD' as const, card_type: 'Compute' as const,
    resizable: true, elastic: false,
    stats: { throughput: 700, availability: 1400, maintenance_cost: 150, deploy_cost: 400, sla_penalty: 400 },
    effect_text: '', effect_id: '', restriction: 'unlimited' as const, is_active: true,
  },
  {
    card_no: 2, card_name: 'Database-A', faction: 'SD' as const, card_type: 'Database' as const,
    resizable: false, elastic: true,
    stats: { throughput: 500, availability: 1300, maintenance_cost: 100, deploy_cost: 300, sla_penalty: 300 },
    effect_text: '', effect_id: '', restriction: 'unlimited' as const, is_active: true,
  },
  {
    card_no: 3, card_name: 'Container-A', faction: 'SD' as const, card_type: 'Container' as const,
    resizable: true, elastic: false,
    stats: { throughput: 600, availability: 1200, maintenance_cost: 120, deploy_cost: 350, sla_penalty: 350 },
    effect_text: '', effect_id: '', restriction: 'unlimited' as const, is_active: true,
  },
]

vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: typeof mockResourceCards }) => unknown) =>
    selector({ allCards: mockResourceCards }),
}))

vi.mock('@/stores/deckStore', () => ({
  useDeckStore: (selector: (s: { decks: { deck_id: number; card_nos: number[] }[] }) => unknown) =>
    selector({ decks: [{ deck_id: 1, card_nos: [1, 2, 3] }] }),
}))

vi.mock('@/stores/battleStore', () => ({
  useBattleStore: (selector: (s: { selectedDeckId: number }) => unknown) =>
    selector({ selectedDeckId: 1 }),
}))

vi.mock('@/stores/gameStore', () => ({
  useGameStore: (selector: (s: { currentGameId: string }) => unknown) =>
    selector({ currentGameId: 'test-game-001' }),
}))

vi.mock('@/generated/constants', () => ({
  isResourceType: (t: string) => ['Compute', 'Container', 'Database'].includes(t),
}))

describe('SelectingPhase', () => {
  beforeEach(() => {
    mockSendSelectStarters.mockClear()
  })

  it('renders title and instruction', () => {
    render(<SelectingPhase />)
    expect(screen.getByText('Select Starting Resources')).toBeInTheDocument()
    expect(screen.getByText('Select Frontend Resource')).toBeInTheDocument()
  })

  it('renders resource cards from deck', () => {
    render(<SelectingPhase />)
    expect(screen.getByText('Compute-A')).toBeInTheDocument()
    expect(screen.getByText('Database-A')).toBeInTheDocument()
    expect(screen.getByText('Container-A')).toBeInTheDocument()
  })

  it('confirm button is disabled until both FE and BE selected', () => {
    render(<SelectingPhase />)
    const confirmBtn = screen.getByText('Confirm')
    expect(confirmBtn).toBeDisabled()
  })

  it('can select frontend and backend cards', () => {
    render(<SelectingPhase />)
    // Select first card as frontend
    fireEvent.click(screen.getByText('Compute-A'))
    // Instruction should change to backend
    expect(screen.getByText('Select Backend Resource')).toBeInTheDocument()
    // Select second card as backend
    fireEvent.click(screen.getByText('Database-A'))
    // Confirm should be enabled now
    const confirmBtn = screen.getByText('Confirm')
    expect(confirmBtn).not.toBeDisabled()
  })

  it('sends select_starters on confirm', () => {
    render(<SelectingPhase />)
    fireEvent.click(screen.getByText('Compute-A'))
    fireEvent.click(screen.getByText('Database-A'))
    fireEvent.click(screen.getByText('Confirm'))
    expect(mockSendSelectStarters).toHaveBeenCalledWith('test-game-001', 1, 2)
  })

  it('shows waiting state after confirm', () => {
    render(<SelectingPhase />)
    fireEvent.click(screen.getByText('Compute-A'))
    fireEvent.click(screen.getByText('Database-A'))
    fireEvent.click(screen.getByText('Confirm'))
    expect(screen.getByText('Waiting for opponent...')).toBeInTheDocument()
  })

  it('reset clears selections', () => {
    render(<SelectingPhase />)
    fireEvent.click(screen.getByText('Compute-A'))
    fireEvent.click(screen.getByText('Database-A'))
    fireEvent.click(screen.getByText('Reset'))
    // Should go back to selecting frontend
    expect(screen.getByText('Select Frontend Resource')).toBeInTheDocument()
    // Confirm should be disabled again
    expect(screen.getByText('Confirm')).toBeDisabled()
  })
})
