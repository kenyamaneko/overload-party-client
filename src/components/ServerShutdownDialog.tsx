import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { GlassDialog, GlassDialogText } from './GlassDialog'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'

/** ServerShutdownDialog はサーバー終了処理の開始を通知し、ホームへの離脱を促すダイアログです */
export function ServerShutdownDialog() {
  const { t } = useTranslation('common')
  const navigate = useNavigate()
  const isVisible = useGameStore((s) => s.isServerShuttingDown)
  const resetGame = useGameStore((s) => s.resetGame)
  const resetBattle = useBattleStore((s) => s.reset)

  function handleReturnHome() {
    resetGame()
    resetBattle()
    navigate('/home')
  }

  return (
    <GlassDialog
      isOpen={isVisible}
      onClose={handleReturnHome}
      accent="yellow"
      icon="🔧"
      title={t('serverShutdown')}
      actions={[{ label: t('serverShutdownReturnHome'), variant: 'ok', onClick: handleReturnHome }]}
    >
      <GlassDialogText>{t('serverShutdownDetail')}</GlassDialogText>
    </GlassDialog>
  )
}
