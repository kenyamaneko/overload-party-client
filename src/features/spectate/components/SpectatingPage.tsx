import { useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSpectateStore } from '@/stores/spectateStore'
import { wsClient } from '@/lib/ws'
import { useWSConnect } from '@/hooks/useWSConnect'
import { ConnectingDialog } from '@/components/ConnectingDialog'
import { FieldLayout } from '@/features/battle/components/field/FieldLayout'
import { OpponentHand } from '@/features/battle/components/hand/OpponentHand'
import { StampPalette } from '@/features/battle/components/stamps/StampPalette'
import { StampOverlay } from '@/features/battle/components/stamps/StampOverlay'
import type { GamePhase } from '@kenyamaneko/overload-party-generated/constants'

export function SpectatingPage() {
  const { gameId } = useParams<{ gameId: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation('battle')

  const isSpectating = useSpectateStore((s) => s.isSpectating)
  const spectatingGameId = useSpectateStore((s) => s.spectatingGameId)
  const gameState = useSpectateStore((s) => s.gameState)
  const gameOver = useSpectateStore((s) => s.gameOver)
  const stopSpectating = useSpectateStore((s) => s.stopSpectating)
  const requestSpectating = useSpectateStore((s) => s.requestSpectating)
  const { isConnecting, connectAndRun, cancelConnect } = useWSConnect()

  const PHASE_ORDER: GamePhase[] = ['draw', 'main', 'battle', 'end']
  const currentPhase = gameState?.currentPhase
  const currentPhaseIdx = currentPhase ? PHASE_ORDER.indexOf(currentPhase as GamePhase) : -1
  const currentTurn = gameState?.currentTurn ?? 0

  const phaseLabels: Record<string, string> = {
    draw: t('phase.draw'),
    main: t('phase.main'),
    battle: t('phase.battle'),
    end: t('phase.end'),
  }

  // Connect WS and send spectate_join when the page mounts
  useEffect(() => {
    if (!gameId) return
    // needsWS を true にして useWSConnection に接続させる
    requestSpectating(gameId)
    connectAndRun(
      () => { wsClient.sendSpectateJoin(gameId) },
      () => { stopSpectating() },
    )
    return () => {
      if (gameId && wsClient.isConnected()) wsClient.sendSpectateLeave(gameId)
      stopSpectating()
    }
  }, [gameId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Navigate back to list when game ends (after a short delay to show result)
  const navigatedRef = useRef(false)
  useEffect(() => {
    if (gameOver && !navigatedRef.current) {
      navigatedRef.current = true
      const timer = setTimeout(() => {
        navigate('/spectate', { replace: true })
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [gameOver, navigate])

  const handleSendStamp = useCallback((stampNo: number) => {
    if (!spectatingGameId) return
    wsClient.sendSpectateStamp(spectatingGameId, stampNo)
  }, [spectatingGameId])

  if (!gameState) {
    return (
      <div
        className="h-full flex flex-col items-center justify-center gap-4"
        style={{ background: 'var(--color-battle-bg-loading)' }}
      >
        <ConnectingDialog open={isConnecting} onCancel={() => { cancelConnect(); navigate('/spectate', { replace: true }) }} />
        {!isConnecting && (
          <>
            <p style={{ color: 'rgba(0,200,255,0.4)', fontFamily: 'monospace', letterSpacing: '2px', fontSize: 'calc(var(--gw) * 0.035)' }}>
              {t('field.loading')}
            </p>
            <button
              onClick={() => navigate('/spectate', { replace: true })}
              className="text-sm text-op-text/50 hover:text-op-text transition-colors"
            >
              {t('spectate.back')}
            </button>
          </>
        )}
      </div>
    )
  }

  const myField = gameState.my.field
  const opponentField = gameState.opponent.field
  const myBudget = gameState.my.budget
  const myInsight = gameState.my.insightPool
  const opponentBudget = gameState.opponent.budget
  const opponentInsight = gameState.opponent.insightPool
  const myRepoCount = gameState.my.repoCount
  const myTrashCount = gameState.my.trashCount
  const opponentRepoCount = gameState.opponent.repoCount
  const opponentTrashCount = gameState.opponent.trashCount
  const opponentHandCount = gameState.opponent.handCount

  return (
    <div
      className="h-full flex flex-col overflow-hidden relative"
      style={{ background: 'var(--color-battle-bg)' }}
    >
      {/* Nebula background layer 1 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 60% 40% at 25% 20%, rgba(100,160,255,0.08) 0%, transparent 70%),
            radial-gradient(ellipse 50% 50% at 75% 25%, rgba(160,120,255,0.06) 0%, transparent 65%),
            radial-gradient(ellipse 70% 35% at 50% 50%, rgba(60,80,120,0.1) 0%, transparent 60%),
            radial-gradient(ellipse 55% 45% at 30% 75%, rgba(80,180,200,0.05) 0%, transparent 65%),
            radial-gradient(ellipse 60% 40% at 80% 80%, rgba(140,100,220,0.05) 0%, transparent 70%)
          `,
          animation: 'nebula-drift 20s ease-in-out infinite alternate',
        }}
      />

      {/* Game-over overlay */}
      {gameOver && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60">
          <p className="text-2xl font-bold text-op-accent mb-2">{t('spectate.gameEnded')}</p>
          <p className="text-sm text-op-text/70 mb-4">
            {t('spectate.winner')}: {gameOver.winnerNum}
          </p>
          <p className="text-xs text-op-text/40">{t('spectate.returningToList')}</p>
        </div>
      )}

      {/* Spectating badge */}
      <div className="absolute top-2 left-2 z-30 px-2 py-1 rounded text-xs font-mono bg-black/50 border border-op-accent/30 text-op-accent/70">
        {t('spectate.watching')}
      </div>

      {/* Opponent hand — 9% */}
      <div className="relative z-10 overflow-visible" style={{ flex: '9 0 0%' }}>
        <OpponentHand count={opponentHandCount} />
      </div>

      {/* Opponent field — 35% */}
      <div className="flex items-center justify-center overflow-hidden relative z-10" style={{ flex: '35 0 0%' }}>
        <FieldLayout
          field={opponentField}
          isOpponent
          trashCount={opponentTrashCount}
          repoCount={opponentRepoCount}
          label={t('field.opponent')}
          budget={opponentBudget}
          insight={opponentInsight}
        />
      </div>

      {/* Center area — 7% */}
      <div
        className="flex items-center justify-between relative z-20"
        style={{
          flex: '7 0 0%',
          margin: '0 calc(var(--gw) * 0.04)',
          padding: '0 calc(var(--gw) * 0.02)',
          borderTop: '1px solid var(--color-battle-separator)',
          borderBottom: '1px solid var(--color-battle-separator)',
        }}
      >
        {/* Phase indicator */}
        <div className="flex items-center" style={{ gap: 'calc(var(--gw) * 0.02)' }}>
          <span className="font-bold" style={{ color: 'var(--color-op-accent)', fontSize: 'calc(var(--gw) * 0.024)', letterSpacing: 1 }}>
            T{String(currentTurn).padStart(2, '0')}
          </span>
          <div style={{ width: 1, height: 'calc(var(--gw) * 0.035)', background: 'rgba(53,55,80,0.8)' }} />
          <span className="font-bold" style={{ fontFamily: "'Noto Sans JP', sans-serif", color: '#fff', fontSize: 'calc(var(--gw) * 0.028)' }}>
            {currentPhase ? phaseLabels[currentPhase] ?? currentPhase : '-'}
          </span>
          <div className="flex" style={{ gap: 'calc(var(--gw) * 0.008)', marginLeft: 'calc(var(--gw) * 0.01)' }}>
            {PHASE_ORDER.map((phase, i) => (
              <div
                key={phase}
                style={{
                  width: 'calc(var(--gw) * 0.02)',
                  height: 'calc(var(--gw) * 0.01)',
                  borderRadius: 2,
                  background: i === currentPhaseIdx
                    ? 'var(--color-op-accent)'
                    : i < currentPhaseIdx
                      ? 'rgba(100,181,246,0.3)'
                      : 'rgba(53,55,80,0.8)',
                  boxShadow: i === currentPhaseIdx ? '0 0 6px rgba(100,180,255,0.3)' : undefined,
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>
        </div>

        {/* Back button */}
        <button
          onClick={() => navigate('/spectate', { replace: true })}
          className="text-xs text-op-text/40 hover:text-op-text/70 transition-colors"
          style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
        >
          {t('spectate.back')}
        </button>
      </div>

      {/* My (player1) field — 35% */}
      <div
        className="flex items-center justify-center overflow-hidden relative z-10"
        style={{ flex: '35 0 0%' }}
      >
        <FieldLayout
          field={myField}
          trashCount={myTrashCount}
          repoCount={myRepoCount}
          label={t('field.you')}
          budget={myBudget}
          insight={myInsight}
          stampContent={<StampPalette onSend={handleSendStamp} />}
        />
      </div>

      {/* Empty hand area placeholder — 14% */}
      <div className="relative z-30" style={{ flex: '14 0 0%' }} />

      {/* Stamp overlay */}
      <StampOverlay />
    </div>
  )
}
