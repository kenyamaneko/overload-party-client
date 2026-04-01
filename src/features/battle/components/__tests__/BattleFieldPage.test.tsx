import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { BattleFieldPage } from '../BattleFieldPage'
import type { ClientGameState, AvailableAction, Field, OpponentField, HandCard } from '@/types/game'

// ---------------------------------------------------------------------------
// Mock i18n
// ---------------------------------------------------------------------------
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'field.loading': 'Loading...',
        'field.opponent': 'OPPONENT',
        'field.you': 'YOU',
        'field.toBattle': 'To Battle',
        'field.endTurn': 'End Turn',
        'field.endPhase': 'End Phase',
        'field.skipBattleTitle': 'Skip Battle?',
        'field.skipBattleConfirm': 'Are you sure?',
        'field.confirmEndTurn': 'Confirm',
        'phase.draw': 'Draw',
        'phase.main': 'Main',
        'phase.battle': 'Battle',
        'phase.end': 'End',
        'battleStart.npcBattle': 'NPC Battle',
        'battleStart.pvpMatch': 'PvP Match',
        'common:cancel': 'Cancel',
      }
      return translations[key] ?? key
    },
  }),
}))

// ---------------------------------------------------------------------------
// Mock wsClient
// ---------------------------------------------------------------------------
vi.mock('@/lib/ws', () => ({
  wsClient: {
    sendGameEnter: vi.fn(),
    sendGameAction: vi.fn(),
  },
}))

// ---------------------------------------------------------------------------
// Mock child components that are not under test
// ---------------------------------------------------------------------------
vi.mock('../animations/AnimationLayer', () => ({
  AnimationLayer: () => null,
}))

vi.mock('../animations/DrawOverlay', () => ({
  DrawOverlay: () => null,
}))

vi.mock('../animations/TurnBanner', () => ({
  TurnBanner: () => null,
}))

vi.mock('../animations/ScreenShake', () => ({
  ScreenShake: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

vi.mock('../animations/BattleStartBanner', () => ({
  BattleStartBanner: () => null,
}))

vi.mock('@/components/GlassDialog', () => ({
  GlassDialog: ({ open, children, actions }: { open: boolean; children: React.ReactNode; actions: { label: string; onClick: () => void }[] }) =>
    open ? (
      <div data-testid="glass-dialog">
        {children}
        {actions.map((a) => (
          <button key={a.label} onClick={a.onClick}>{a.label}</button>
        ))}
      </div>
    ) : null,
  GlassDialogText: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}))

vi.mock('../stamps/StampPalette', () => ({
  StampPalette: () => null,
}))

vi.mock('@/lib/factions', () => ({
  getFactionDisplay: () => ({ name: 'NPC', border: '', theme: { primary: '', bg: '', surface: '', secondary: '', border: '', glow: '', tint: '' } }),
}))

vi.mock('@/hooks/useGW', () => ({
  useGW: () => 400,
}))

vi.mock('@/contexts/GameSizeContext', () => ({
  default: { Provider: ({ children }: { children: React.ReactNode }) => children, Consumer: () => null },
}))

// ---------------------------------------------------------------------------
// Mock card components: render minimal DOM with data-testid
// ---------------------------------------------------------------------------
vi.mock('@/components/card', () => ({
  ListCard: ({ card }: { card: { card_name: string } }) => (
    <div data-testid={`list-card-${card.card_name}`}>{card.card_name}</div>
  ),
  FieldCard: () => <div data-testid="field-card" />,
  CardBack: () => <div data-testid="card-back" />,
}))

vi.mock('@/components/card/colorUtils', () => ({
  mixHexColor: () => '#000',
  mixBorderColor: () => '#000',
}))

vi.mock('../field/PlaceParticles', () => ({
  PlaceParticles: () => null,
}))

// ---------------------------------------------------------------------------
// Mutable mock data -- tests mutate these before rendering
// ---------------------------------------------------------------------------

const mockPlayCard = vi.fn()
const mockAttack = vi.fn()
const mockEndPhase = vi.fn()

// useBattleField return value
let battleFieldReturn: ReturnType<typeof import('../../hooks/useBattleField').useBattleField>
// useAvailableActions return value
let availableActionsReturn: ReturnType<typeof import('../../hooks/useAvailableActions').useAvailableActions>

// ---------------------------------------------------------------------------
// Mock hooks
// ---------------------------------------------------------------------------
vi.mock('../../hooks/useBattleField', () => ({
  useBattleField: () => battleFieldReturn,
}))

vi.mock('../../hooks/useBattleActions', () => ({
  useBattleActions: () => ({
    playCard: mockPlayCard,
    attack: mockAttack,
    scaleUp: vi.fn(),
    endPhase: mockEndPhase,
  }),
}))

vi.mock('../../hooks/useAvailableActions', () => ({
  useAvailableActions: () => availableActionsReturn,
}))

vi.mock('../../hooks/useBattleAnimations', () => ({
  useBattleAnimations: () => ({
    isAnimating: false,
    currentAction: null,
    events: [],
    enqueue: vi.fn(),
    onComplete: vi.fn(),
    shaking: false,
    hitIds: new Set<string>(),
    dyingIds: new Set<string>(),
  }),
}))

vi.mock('../../hooks/usePlacedCards', () => ({
  usePlacedCards: () => new Set<string>(),
}))

vi.mock('../../hooks/useFlippedCards', () => ({
  useFlippedCards: () => new Set<string>(),
}))

vi.mock('../../hooks/useDrawAnimation', () => ({
  useDrawAnimation: () => ({ isDrawing: false, drawCount: 0 }),
}))

// ---------------------------------------------------------------------------
// Mock stores
// ---------------------------------------------------------------------------

const mockAllCards = [
  {
    card_id: 'SH-0115', card_name: 'Deployable-A', faction: 'SHE' as const, card_type: 'Compute' as const,
    resizable: true, elastic: false,
    stats: { throughput: 700, availability: 1400, maintenance_cost: 150, deploy_turn: 400, sla_penalty: 400 },
    effect_text: '', effect_id: '', restriction: 'unlimited' as const, is_active: true,
  },
  {
    card_id: 'TK-0210', card_name: 'Deployable-B', faction: 'Tenki' as const, card_type: 'Database' as const,
    resizable: false, elastic: true,
    stats: { throughput: 500, availability: 1300, maintenance_cost: 100, deploy_turn: 300, sla_penalty: 300 },
    effect_text: '', effect_id: '', restriction: 'unlimited' as const, is_active: true,
  },
  {
    card_id: 'SH-0101', card_name: 'FE-Card', faction: 'SHE' as const, card_type: 'Compute' as const,
    resizable: true, elastic: false,
    stats: { throughput: 700, availability: 500, maintenance_cost: 150, deploy_turn: 400, sla_penalty: 400 },
    effect_text: '', effect_id: '', restriction: 'unlimited' as const, is_active: true,
  },
  {
    card_id: 'SH-0110', card_name: 'FE-Card-2', faction: 'SHE' as const, card_type: 'Compute' as const,
    resizable: true, elastic: false,
    stats: { throughput: 1400, availability: 1200, maintenance_cost: 200, deploy_turn: 600, sla_penalty: 400 },
    effect_text: '', effect_id: '', restriction: 'unlimited' as const, is_active: true,
  },
  {
    card_id: 'TK-0150', card_name: 'Opp-FE-Card', faction: 'Tenki' as const, card_type: 'Compute' as const,
    resizable: true, elastic: false,
    stats: { throughput: 600, availability: 600, maintenance_cost: 150, deploy_turn: 400, sla_penalty: 250 },
    effect_text: '', effect_id: '', restriction: 'unlimited' as const, is_active: true,
  },
  {
    card_id: 'SH-0300', card_name: 'Attach-Card', faction: 'SHE' as const, card_type: 'Attachment_TP' as const,
    resizable: false, elastic: false,
    stats: { throughput: 0, availability: 0, maintenance_cost: 0, deploy_turn: 200, sla_penalty: 0 },
    effect_text: 'TP+200', effect_id: 'attach_tp_boost', restriction: 'unlimited' as const, is_active: true,
  },
]

vi.mock('@/stores/cardStore', () => ({
  useCardStore: (selector: (s: { allCards: typeof mockAllCards }) => unknown) =>
    selector({ allCards: mockAllCards }),
}))

vi.mock('@/stores/gameStore', () => ({
  useGameStore: (selector: (s: { currentGameId: string | null; gameState: null; gameOver: null; turnControls: null }) => unknown) =>
    selector({ currentGameId: 'test-game-001', gameState: null, gameOver: null, turnControls: null }),
}))

vi.mock('@/stores/battleStore', () => ({
  useBattleStore: (selector: (s: { selectedDeckId: number; selectedMode: string; selectedNpcFaction: string }) => unknown) =>
    selector({ selectedDeckId: 1, selectedMode: 'npc', selectedNpcFaction: 'SHE' }),
}))

vi.mock('@/stores/playerStore', () => ({
  usePlayerStore: (selector: (s: { player: { username: string; level: number } }) => unknown) =>
    selector({ player: { username: 'TestPlayer', level: 5 } }),
}))

// ---------------------------------------------------------------------------
// Helpers -- build game state
// ---------------------------------------------------------------------------

function makeHandCard(instanceId: string, cardId: string): HandCard {
  return { instanceId, cardId, artNo: 0 }
}

function makeResource(
  id: string, cardId: string, tp = 700,
): import('@/types/game').ResourceInstance {
  return {
    instanceId: id, cardId, artNo: 0, rank: 'small', instanceFamily: '',
    currentAV: 500, maxAV: 500, currentTP: tp, maxTP: tp,
    currentYield: 0, maxYield: 0, damage: 0,
    attachments: [], temporaryEffects: [], monetizedAmount: 0,
    hasAttacked: false, effectUsedThisTurn: false, deployedOnTurn: 1, deployOrder: 1,
    faceDown: false, elasticBonus: 0,
  }
}

function emptyField(): Field {
  return { frontend: [null, null, null], backend: [null, null, null], support: [null, null, null] }
}

/**
 * Build an opponent field where all slots are occupied.
 * This prevents empty slot labels from conflicting with the player field's labels.
 */
function fullOpponentField(): OpponentField {
  return {
    frontend: [makeResource('opp_f0', 'TK-0150'), makeResource('opp_f1', 'TK-0150'), makeResource('opp_f2', 'TK-0150')],
    backend: [makeResource('opp_b0', 'TK-0150'), makeResource('opp_b1', 'TK-0150'), makeResource('opp_b2', 'TK-0150')],
    support: [
      { instanceId: 'opp_s0', cardId: 'TEST-0300', artNo: 0, faceDown: true, peeked: false },
      { instanceId: 'opp_s1', cardId: 'TEST-0301', artNo: 0, faceDown: true, peeked: false },
      { instanceId: 'opp_s2', cardId: 'TEST-0302', artNo: 0, faceDown: true, peeked: false },
    ],
  }
}

function makeMainPhaseState(overrides?: {
  myField?: Field
  opponentField?: OpponentField
  hand?: HandCard[]
}): ClientGameState {
  return {
    gameId: 'mock-game-001',
    currentTurn: 3,
    currentPhase: 'main',
    activePlayer: 1,
    isMyTurn: true,
    turnStartedAt: '2026-01-01T00:00:00Z',
    my: {
      playerNum: 1,
      budget: 7500,
      insightPool: 1200,
      timeBank: 245,
      field: overrides?.myField ?? emptyField(),
      hand: overrides?.hand ?? [makeHandCard('h1', 'SH-0115'), makeHandCard('h2', 'TK-0210')],
      repoCount: 21,
      trashCount: 2,
      trash: [],
    },
    opponent: {
      playerNum: 2,
      budget: 8000,
      insightPool: 600,
      timeBank: 270,
      field: overrides?.opponentField ?? fullOpponentField(),
      handCount: 3,
      repoCount: 22,
      trashCount: 1,
      trash: [],
    },
  }
}

function makeBattlePhaseState(overrides?: {
  myField?: Field
  opponentField?: OpponentField
}): ClientGameState {
  const myField = overrides?.myField ?? {
    frontend: [makeResource('f0', 'SH-0101'), makeResource('f1', 'SH-0110'), null],
    backend: [null, null, null],
    support: [null, null, null],
  }
  const opponentField: OpponentField = overrides?.opponentField ?? {
    frontend: [makeResource('opp_f0', 'TK-0150'), makeResource('opp_f1', 'TK-0150'), null],
    backend: [null, null, null],
    support: [null, null, null],
  }
  return {
    gameId: 'mock-game-001',
    currentTurn: 3,
    currentPhase: 'battle',
    activePlayer: 1,
    isMyTurn: true,
    turnStartedAt: '2026-01-01T00:00:00Z',
    my: {
      playerNum: 1,
      budget: 7500,
      insightPool: 800,
      timeBank: 200,
      field: myField,
      hand: [makeHandCard('h1', 'SH-0115')],
      repoCount: 21,
      trashCount: 2,
      trash: [],
    },
    opponent: {
      playerNum: 2,
      budget: 8000,
      insightPool: 600,
      timeBank: 270,
      field: opponentField,
      handCount: 3,
      repoCount: 22,
      trashCount: 1,
      trash: [],
    },
  }
}

function setBattleFieldReturn(gs: ClientGameState) {
  battleFieldReturn = {
    gameState: gs,
    gameOver: null,
    currentGameId: 'test-game-001',
    isMyTurn: gs.isMyTurn,
    currentPhase: gs.currentPhase,
    myField: gs.my.field,
    opponentField: gs.opponent.field,
    myHand: gs.my.hand,
    myBudget: gs.my.budget,
    myInsight: gs.my.insightPool,
    opponentBudget: gs.opponent.budget,
    opponentInsight: gs.opponent.insightPool,
    currentTurn: gs.currentTurn,
    myRepoCount: gs.my.repoCount,
    myTrashCount: gs.my.trashCount,
    opponentRepoCount: gs.opponent.repoCount,
    opponentTrashCount: gs.opponent.trashCount,
    opponentHandCount: gs.opponent.handCount,
  }
}

function setAvailableActions(
  actions: AvailableAction[],
  canEndPhase = true,
) {
  availableActionsReturn = {
    actions,
    canPlayCard: (handInstanceId: string) => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'play_card' }> =>
          a.type === 'play_card' && a.hand_instance_id === handInstanceId,
      )
      return a ? { zones: a.valid_zones ?? [], targets: a.valid_targets ?? [], choiceOptions: a.choice_options } : null
    },
    canAttackWith: (sourceInstanceId: string): string[] => {
      const a = actions.find(
        (a): a is Extract<AvailableAction, { type: 'attack' }> =>
          a.type === 'attack' && a.source_instance_id === sourceInstanceId,
      )
      return a?.valid_targets ?? []
    },
    canScaleUp: () => null,
    canUseEffect: () => null,
    canMonetize: () => 0,
    canEndPhase,
    discardRequired: 0,
    isActionable: () => false,
  }
}

/**
 * Helper to get the my-field container element from the rendered BattleFieldPage.
 * The page renders: [opponent hand (9%)] [opponent field (35%)] [center (7%)] [my field (35%)] [hand (14%)]
 * My field container is the 4th child (flex: 35, with onClick stopPropagation).
 */
function getMyFieldContainer(container: HTMLElement): HTMLElement {
  const mainDiv = container.querySelector('.h-full.flex.flex-col')!
  // Children order: nebula1, nebula2, opponentHand, opponentField, center, myField, handArea
  // myField is the div with style "flex: 35 0 0%" and onClick stopPropagation.
  // It is the second div with flex: 35 (the first is opponent field).
  const flexDivs = mainDiv.querySelectorAll<HTMLElement>(':scope > div[style*="flex: 35"]')
  // flexDivs[0] = opponent field, flexDivs[1] = my field
  return flexDivs[1]!
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('BattleFieldPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Default: empty state so we can set per-test
    setBattleFieldReturn(makeMainPhaseState())
    setAvailableActions([], true)
  })

  // -------------------------------------------------------------------------
  // Test 1: highlights valid zones when a deployable card is selected
  // -------------------------------------------------------------------------
  it('highlights valid zones when a deployable card is selected', () => {
    // Use fullOpponentField so opponent slots are occupied (no label conflicts)
    const gs = makeMainPhaseState({
      myField: emptyField(),
      opponentField: fullOpponentField(),
      hand: [makeHandCard('h1', 'SH-0115'), makeHandCard('h2', 'TK-0210')],
    })
    setBattleFieldReturn(gs)
    setAvailableActions([
      { type: 'play_card', hand_instance_id: 'h1', card_id: 'SH-0115', valid_zones: ['frontend_0', 'backend_0'], valid_targets: [] },
    ])

    const { container } = render(<BattleFieldPage />)

    // Click hand card h1 (ListCard renders card_name 'Deployable-A')
    fireEvent.click(screen.getByText('Deployable-A'))

    // Get the my-field container to scope our queries
    const myFieldEl = getMyFieldContainer(container)

    // All my-field empty slots are rendered as <button> elements.
    // Highlighted empty slots have class 'bg-[rgba(0,200,255,0.08)]'.
    // Non-highlighted empty slots have class 'bg-[rgba(0,200,255,0.03)]'.
    const emptySlotButtons = myFieldEl.querySelectorAll<HTMLButtonElement>(
      'button.flex.items-center.justify-center.border.border-dashed',
    )

    // My field is all empty: 3 frontend + 3 backend + 3 support = 9 empty slots
    expect(emptySlotButtons.length).toBe(9)

    // Check which slots are highlighted
    const highlightedSlots: string[] = []
    const nonHighlightedSlots: string[] = []
    emptySlotButtons.forEach((btn) => {
      const label = btn.textContent?.trim() ?? ''
      if (btn.className.includes('bg-[rgba(0,200,255,0.08)]')) {
        highlightedSlots.push(label)
      } else {
        nonHighlightedSlots.push(label)
      }
    })

    // valid_zones includes frontend_0, backend_0 -> highlightZones = ['frontend', 'backend']
    // All empty frontend and backend slots should be highlighted (FieldLayout passes highlight to whole zone)
    expect(highlightedSlots).toContain('F1')
    expect(highlightedSlots).toContain('F2')
    expect(highlightedSlots).toContain('F3')
    expect(highlightedSlots).toContain('B1')
    expect(highlightedSlots).toContain('B2')
    expect(highlightedSlots).toContain('B3')

    // Support slots should NOT be highlighted
    expect(nonHighlightedSlots).toContain('S1')
    expect(nonHighlightedSlots).toContain('S2')
    expect(nonHighlightedSlots).toContain('S3')
  })

  // -------------------------------------------------------------------------
  // Test 2: does not highlight occupied slots even in valid zones
  // -------------------------------------------------------------------------
  it('does not highlight occupied slots even in valid zones', () => {
    // frontend_0 is occupied, frontend_1 and frontend_2 are empty
    const myField: Field = {
      frontend: [makeResource('f0', 'SH-0101'), null, null],
      backend: [null, null, null],
      support: [null, null, null],
    }
    const gs = makeMainPhaseState({
      myField,
      opponentField: fullOpponentField(),
      hand: [makeHandCard('h1', 'SH-0115')],
    })
    setBattleFieldReturn(gs)
    // Server says frontend_0 is valid (but slot is occupied -- defense test)
    setAvailableActions([
      { type: 'play_card', hand_instance_id: 'h1', card_id: 'SH-0115', valid_zones: ['frontend_0', 'frontend_1'], valid_targets: [] },
    ])

    const { container } = render(<BattleFieldPage />)

    // Click the hand card
    fireEvent.click(screen.getByText('Deployable-A'))

    const myFieldEl = getMyFieldContainer(container)

    // The occupied slot (f0 at frontend[0]) renders as a ResourceSlot <div>, NOT as a <button>.
    // It does not get the "F1" label (that only appears on empty slots).
    // So there should be no "F1" button in my-field at all.
    const emptySlotButtons = myFieldEl.querySelectorAll<HTMLButtonElement>(
      'button.flex.items-center.justify-center.border.border-dashed',
    )

    // 2 empty frontend + 3 empty backend + 3 empty support = 8 empty slots
    expect(emptySlotButtons.length).toBe(8)

    // Check that the occupied slot is NOT among the highlighted buttons
    const highlightedLabels: string[] = []
    emptySlotButtons.forEach((btn) => {
      if (btn.className.includes('bg-[rgba(0,200,255,0.08)]')) {
        highlightedLabels.push(btn.textContent?.trim() ?? '')
      }
    })

    // F1 label is not rendered at all (slot is occupied)
    expect(highlightedLabels).not.toContain('F1')
    // F2 (frontend[1]) should be highlighted (empty, in highlighted zone)
    expect(highlightedLabels).toContain('F2')
  })

  // -------------------------------------------------------------------------
  // Test 3: calls playCard with zone_index format on slot click
  // -------------------------------------------------------------------------
  it('calls playCard with zone and index on slot click', () => {
    const gs = makeMainPhaseState({
      myField: emptyField(),
      opponentField: fullOpponentField(),
      hand: [makeHandCard('h1', 'SH-0115')],
    })
    setBattleFieldReturn(gs)
    setAvailableActions([
      { type: 'play_card', hand_instance_id: 'h1', card_id: 'SH-0115', valid_zones: ['frontend_1'], valid_targets: [] },
    ])

    const { container } = render(<BattleFieldPage />)

    // Select hand card h1
    fireEvent.click(screen.getByText('Deployable-A'))

    // Click frontend slot index 1 -- the empty slot shows label "F2" (index+1)
    // Since opponent field is fully occupied, "F2" only appears in my field
    const myFieldEl = getMyFieldContainer(container)
    const f2Span = within(myFieldEl).getByText('F2')
    const f2Button = f2Span.closest('button')!
    fireEvent.click(f2Button)

    expect(mockPlayCard).toHaveBeenCalledTimes(1)
    expect(mockPlayCard).toHaveBeenCalledWith('h1', { zone: 'frontend', index: 1 })
  })

  // -------------------------------------------------------------------------
  // Test 4: shows attack targets when attacker selected in battle phase
  // -------------------------------------------------------------------------
  it('shows attack targets when attacker selected in battle phase', () => {
    const gs = makeBattlePhaseState()
    setBattleFieldReturn(gs)
    setAvailableActions([
      { type: 'attack', source_instance_id: 'f0', valid_targets: ['opp_f0', 'opp_f1'] },
      { type: 'attack', source_instance_id: 'f1', valid_targets: ['opp_f0'] },
    ])

    const { container } = render(<BattleFieldPage />)

    // My field has f0 at frontend[0] and f1 at frontend[1] (both ResourceSlots).
    // We need to click f0 to select it as attacker.
    //
    // DOM structure: the ResourceSlot renders as a <div class="overflow-hidden flex flex-col cursor-pointer ...">
    // containing a FieldCard inside it, plus optional overlay divs.
    //
    // My field is the second flex:35 container.
    const myFieldEl = getMyFieldContainer(container)

    // Find clickable resource card containers in my field.
    // ResourceSlot renders: <div class="overflow-hidden flex flex-col cursor-pointer ...">
    const myResourceSlots = myFieldEl.querySelectorAll<HTMLElement>(
      'div.overflow-hidden.flex.flex-col.cursor-pointer',
    )
    // My field: f0, f1 in frontend = 2 resource slots
    expect(myResourceSlots.length).toBe(2)

    // Click f0 (first resource slot in my field)
    fireEvent.click(myResourceSlots[0]!)

    // After selecting f0 as attacker, the opponent FieldLayout receives attackableIds
    // containing opp_f0 and opp_f1. Each opponent resource with canAttack=true renders
    // an overlay <div> with class containing "attack-ready".
    //
    // Note: f1 in my field is also attackable (attackableIds) and not selected, so it
    // also gets the attack-ready overlay. We scope the query to the opponent field area
    // (the first flex:35 container) to only count opponent targets.
    const mainDiv = container.querySelector('.h-full.flex.flex-col')!
    const flexDivs = mainDiv.querySelectorAll<HTMLElement>(':scope > div[style*="flex: 35"]')
    const opponentFieldEl = flexDivs[0]!

    const attackReadyOverlays = opponentFieldEl.querySelectorAll('[class*="attack-ready"]')
    // Both opp_f0 and opp_f1 are targets -> 2 overlays in opponent field
    expect(attackReadyOverlays.length).toBe(2)
  })

  // -------------------------------------------------------------------------
  // Test 5: end phase button visible in main and battle phases
  // -------------------------------------------------------------------------
  it('end phase button visible in main phase', () => {
    const gs = makeMainPhaseState()
    setBattleFieldReturn(gs)
    setAvailableActions([], true)

    render(<BattleFieldPage />)

    // In main phase, two buttons should be visible:
    // "To Battle" and "End Turn"
    expect(screen.getByText('To Battle')).toBeInTheDocument()
    expect(screen.getByText('End Turn')).toBeInTheDocument()
  })

  it('end phase button visible in battle phase', () => {
    const gs = makeBattlePhaseState()
    setBattleFieldReturn(gs)
    setAvailableActions([], true)

    render(<BattleFieldPage />)

    // In battle phase, a single "End Turn" button should be visible
    expect(screen.getByText('End Turn')).toBeInTheDocument()
    // "To Battle" should NOT be present in battle phase
    expect(screen.queryByText('To Battle')).not.toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Test 6: highlights valid attachment targets on own field
  // -------------------------------------------------------------------------
  it('highlights valid attachment targets when an Attachment card is selected', () => {
    // My field has a resource at frontend[0] that can receive attachments
    const myField: Field = {
      frontend: [makeResource('f0', 'SH-0101'), null, null],
      backend: [makeResource('b0', 'TK-0210'), null, null],
      support: [null, null, null],
    }
    const gs = makeMainPhaseState({
      myField,
      opponentField: fullOpponentField(),
      hand: [makeHandCard('h1', 'SH-0300')], // Attachment card
    })
    setBattleFieldReturn(gs)
    // Attachment: valid_targets has instanceIds, valid_zones is empty
    setAvailableActions([
      { type: 'play_card', hand_instance_id: 'h1', card_id: 'SH-0300', valid_zones: [], valid_targets: ['f0', 'b0'] },
    ])

    const { container } = render(<BattleFieldPage />)

    // Select the Attachment card from hand
    fireEvent.click(screen.getByText('Attach-Card'))

    // After selecting the attachment card, my field resources f0 and b0 should
    // have the attack-ready glow (reused for attach targets).
    const myFieldEl = getMyFieldContainer(container)
    const attackReadyOverlays = myFieldEl.querySelectorAll('[class*="attack-ready"]')
    expect(attackReadyOverlays.length).toBe(2)
  })

  // -------------------------------------------------------------------------
  // Test 7: calls playCard with targetInstanceId when clicking attachment target
  // -------------------------------------------------------------------------
  it('calls playCard with targetInstanceId when clicking a valid attachment target', () => {
    const myField: Field = {
      frontend: [makeResource('f0', 'SH-0101'), null, null],
      backend: [null, null, null],
      support: [null, null, null],
    }
    const gs = makeMainPhaseState({
      myField,
      opponentField: fullOpponentField(),
      hand: [makeHandCard('h1', 'SH-0300')],
    })
    setBattleFieldReturn(gs)
    setAvailableActions([
      { type: 'play_card', hand_instance_id: 'h1', card_id: 'SH-0300', valid_zones: [], valid_targets: ['f0'] },
    ])

    const { container } = render(<BattleFieldPage />)

    // Select the Attachment card
    fireEvent.click(screen.getByText('Attach-Card'))

    // Click the target resource f0 in my field
    const myFieldEl = getMyFieldContainer(container)
    const resourceSlots = myFieldEl.querySelectorAll<HTMLElement>(
      'div.overflow-hidden.flex.flex-col.cursor-pointer',
    )
    expect(resourceSlots.length).toBe(1) // Only f0
    fireEvent.click(resourceSlots[0]!)

    // playCard should be called with the target instanceId
    expect(mockPlayCard).toHaveBeenCalledTimes(1)
    expect(mockPlayCard).toHaveBeenCalledWith('h1', { zone: 'frontend', index: 0 }, 'f0')
  })

  // -------------------------------------------------------------------------
  // Test 8: deselecting attachment card clears target highlights
  // -------------------------------------------------------------------------
  it('clears attachment targets when card is deselected', () => {
    const myField: Field = {
      frontend: [makeResource('f0', 'SH-0101'), null, null],
      backend: [null, null, null],
      support: [null, null, null],
    }
    const gs = makeMainPhaseState({
      myField,
      opponentField: fullOpponentField(),
      hand: [makeHandCard('h1', 'SH-0300')],
    })
    setBattleFieldReturn(gs)
    setAvailableActions([
      { type: 'play_card', hand_instance_id: 'h1', card_id: 'SH-0300', valid_zones: [], valid_targets: ['f0'] },
    ])

    const { container } = render(<BattleFieldPage />)

    // Select the Attachment card
    fireEvent.click(screen.getByText('Attach-Card'))

    // Verify target is highlighted
    const myFieldEl = getMyFieldContainer(container)
    let overlays = myFieldEl.querySelectorAll('[class*="attack-ready"]')
    expect(overlays.length).toBe(1)

    // Click the same card again to deselect
    fireEvent.click(screen.getByText('Attach-Card'))

    // Targets should be cleared
    overlays = myFieldEl.querySelectorAll('[class*="attack-ready"]')
    expect(overlays.length).toBe(0)
  })
})
