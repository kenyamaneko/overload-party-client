import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SelectingPhase } from '../SelectingPhase'

// Mock i18n
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'selecting.title': 'STARTING RESOURCE',
        'selecting.selectCard': 'Select a card to place',
        'selecting.selectSlot': 'Select a slot to place it',
        'selecting.waitingForOpponent': 'Waiting for opponent...',
        'selecting.frontend': 'FRONTEND',
        'selecting.backend': 'BACKEND',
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

// Mock gameStore: provide currentGameId and available_actions with select_starter entries
const defaultActions = [
  { type: 'select_starter' as const, card_id: 1, valid_zones: ['frontend', 'backend'] },
  { type: 'select_starter' as const, card_id: 2, valid_zones: ['backend'] },
  { type: 'select_starter' as const, card_id: 3, valid_zones: ['frontend', 'backend'] },
]

// Mutable ref so tests can simulate server clearing actions after confirm
let mockAvailableActions = [...defaultActions]

vi.mock('@/stores/gameStore', () => ({
  useGameStore: (selector: (s: { currentGameId: string; gameState: { my: { available_actions: typeof defaultActions } } }) => unknown) =>
    selector({
      currentGameId: 'test-game-001',
      gameState: { my: { available_actions: mockAvailableActions } },
    }),
}))

/** Helper: select a card from the grid and place it into a slot (FE or BE). */
function placeCard(cardName: string, slotLabel: 'FRONTEND' | 'BACKEND') {
  // Step 1: Click card in the grid
  fireEvent.click(screen.getByText(cardName))
  // Step 2: Click the slot button — the slot label is a <span>, and the
  // slot button is its sibling. When a card is selected, the button shows "▼".
  // Find the slot by label, then click the sibling button.
  const label = screen.getByText(slotLabel)
  const slotButton = label.parentElement!.querySelector('button')!
  fireEvent.click(slotButton)
}

describe('SelectingPhase', () => {
  beforeEach(() => {
    mockSendSelectStarters.mockClear()
    mockAvailableActions = [...defaultActions]
  })

  it('renders title and instruction', () => {
    render(<SelectingPhase />)
    expect(screen.getByText('STARTING RESOURCE')).toBeInTheDocument()
    expect(screen.getByText('Select a card to place')).toBeInTheDocument()
  })

  it('renders resource cards from available_actions', () => {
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

  it('can select frontend and backend cards via 2-step flow', () => {
    render(<SelectingPhase />)

    // Step 1: Click card in grid → instruction changes
    fireEvent.click(screen.getByText('Compute-A'))
    expect(screen.getByText('Select a slot to place it')).toBeInTheDocument()

    // Step 2: Click frontend slot to place it
    const feLabel = screen.getByText('FRONTEND')
    fireEvent.click(feLabel.parentElement!.querySelector('button')!)

    // Place Database-A in backend
    placeCard('Database-A', 'BACKEND')

    // Confirm should be enabled now
    const confirmBtn = screen.getByText('Confirm')
    expect(confirmBtn).not.toBeDisabled()
  })

  it('sends select_starters on confirm', () => {
    render(<SelectingPhase />)
    placeCard('Compute-A', 'FRONTEND')
    placeCard('Database-A', 'BACKEND')
    fireEvent.click(screen.getByText('Confirm'))
    expect(mockSendSelectStarters).toHaveBeenCalledWith('test-game-001', 1, 2, undefined, undefined)
  })

  it('shows waiting state after confirm', () => {
    render(<SelectingPhase />)
    placeCard('Compute-A', 'FRONTEND')
    placeCard('Database-A', 'BACKEND')
    // Simulate server accepting selection (clears available_actions)
    mockAvailableActions = []
    fireEvent.click(screen.getByText('Confirm'))
    expect(screen.getByText('Waiting for opponent...')).toBeInTheDocument()
  })

  it('reset clears selections', () => {
    render(<SelectingPhase />)
    placeCard('Compute-A', 'FRONTEND')
    placeCard('Database-A', 'BACKEND')
    fireEvent.click(screen.getByText('Reset'))
    // Should go back to initial state
    expect(screen.getByText('Select a card to place')).toBeInTheDocument()
    expect(screen.getByText('Confirm')).toBeDisabled()
  })
})
