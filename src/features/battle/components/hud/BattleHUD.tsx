import type { GamePhase } from '@/types/game'

interface BattleHUDProps {
  turn: number
  phase: GamePhase | null
  isMyTurn: boolean
  myBudget: number
  myInsight: number
  opponentBudget: number
  opponentInsight: number
}

const phaseLabels: Record<string, string> = {
  draw: 'Draw',
  yield: 'Yield',
  main: 'Main',
  battle: 'Battle',
  end: 'End',
  selecting: 'Selecting',
}

/** BattleHUD はバトル中の HUD を表示します */
export function BattleHUD({ turn, phase, isMyTurn, myBudget, myInsight, opponentBudget, opponentInsight }: BattleHUDProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2 bg-op-bg-darker/80 backdrop-blur-sm border-b border-op-primary/10">
      {/* Opponent resources */}
      <div className="flex gap-3 text-xs">
        <span className="text-op-warning">B:{opponentBudget}</span>
        <span className="text-op-error">Insight:{opponentInsight}</span>
      </div>

      {/* Center: phase + turn */}
      <div className="text-center">
        <div className="text-[10px] text-op-text/40">Turn {turn}</div>
        <div className={`text-sm font-bold ${isMyTurn ? 'text-op-success' : 'text-op-error'}`}>
          {phase ? phaseLabels[phase] ?? phase : '-'}
          {isMyTurn ? ' (Your Turn)' : ' (Opponent)'}
        </div>
      </div>

      {/* My resources */}
      <div className="flex gap-3 text-xs">
        <span className="text-op-warning">B:{myBudget}</span>
        <span className="text-op-accent">Insight:{myInsight}</span>
      </div>
    </div>
  )
}
